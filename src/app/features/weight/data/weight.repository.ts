import { Injectable, computed, inject } from '@angular/core';
import { DayRecordRepository } from '../../../core/day/day-record.repository';
import { StorageService } from '../../../core/storage/storage.service';
import { ToastService } from '../../../core/ui/toast.service';
import { fromDayKey, todayKey } from '../../../core/utils/date.utils';
import {
  WeightConfig, WeightDayType, WeightDays, cupsPerDay, currentKg, healthPercent, isMadeUpPlan, planPosition, planWeeks, round1, weeklyValues, weightConfig,
} from '../domain/weight-plan';

/**
 * Reads and writes the weight records: "w-cfg", "w-log", "w-days", "w-swap", "w-lift"
 * and the weight fields of the day records (wa, cups, wmin, wstp, sl).
 */
@Injectable({ providedIn: 'root' })
export class WeightRepository {
  private readonly storage = inject(StorageService);
  private readonly dayRecords = inject(DayRecordRepository);
  private readonly toast = inject(ToastService);

  /** Old wc() */
  readonly config = computed<WeightConfig>(() => {
    const c = weightConfig(this.storage.get<Partial<WeightConfig>>('w-cfg'));
    // Weights without a written start: the first one is the start.
    const first = Object.values(this.log()).find((x): x is number => typeof x === 'number');
    return c.start || !first ? c : { ...c, start: first, goal: c.goal || first };
  });

  /** Old wlog(): { week: kg } */
  readonly log = computed<Record<string, unknown>>(() => this.storage.get<{ v?: Record<string, unknown> }>('w-log')?.v ?? {});

  /** Old wdays() */
  readonly days = computed<WeightDays>(() => {
    const d = this.storage.get<Partial<WeightDays>>('w-days') ?? {};
    return { walk: { ...d.walk }, water: { ...d.water }, gym: { ...d.gym } };
  });

  /** Old wSet(): a plan was started (a start weight, or weights written). */
  readonly isSet = computed(() => {
    const c = this.storage.get<Partial<WeightConfig>>('w-cfg');
    if (Object.keys(this.log()).length) return true;
    const ticked = Object.values(this.days()).some((d) => Object.keys(d).length);
    return (c?.start ?? 0) > 0 && (ticked || !isMadeUpPlan(c));
  });

  /** Old wVals() */
  readonly values = computed(() => weeklyValues(this.config(), this.log()));

  /** Old wCurKg() */
  readonly currentKg = computed(() => currentKg(this.config(), this.values()));

  /** Old wSwaps(): { "pk|meal|item": food name } */
  readonly swaps = computed<Record<string, string>>(() => this.storage.get<{ s?: Record<string, string> }>('w-swap')?.s ?? {});

  /** Old wLifts(): { "day-exercise": [[dayKey, kg], ...] } */
  readonly lifts = computed<Record<string, Array<[string, number]>>>(() => this.storage.get<{ l?: Record<string, Array<[string, number]>> }>('w-lift')?.l ?? {});

  /** Old dayDoc(k) – the day record, read-only. */
  day(dayKey: string): Record<string, any> {
    return this.dayRecords.get(dayKey);
  }

  /** Old stHealth(k): health part of the day score, null outside the plan. */
  healthPercent(dayKey: string): number | null {
    if (!this.isSet()) return null;
    return healthPercent(this.config(), this.days(), dayKey, this.day(dayKey));
  }

  /* ---------- plan settings ---------- */

  /** Old wsetup form: start a plan today. */
  startPlan(start: number, goal: number, weeks: number, height: number): void {
    this.storage.put('w-cfg', { ...(this.storage.get('w-cfg') ?? {}), start, goal, weeks, height, startDate: todayKey() });
    this.toast.show('اتعملت الخطة');
  }

  /** The plan's weeks are over: four more, counted from now. */
  extendPlan(): void {
    const c = this.config(), passed = Math.floor((Date.now() - fromDayKey(c.startDate).getTime()) / 6048e5);
    this.setConfig({ weeks: Math.max(planWeeks(c), passed) + 4 });
    this.toast.show('اتمدت الخطة', () => this.setConfig({ weeks: c.weeks }));
  }

  /** Delete the plan with its weights and ticked days: back to "ابدأ خطة الوزن". */
  deletePlan(): void {
    const old = ['w-cfg', 'w-log', 'w-days'].map((k) => [k, this.storage.get<object>(k)] as const).filter((x): x is [string, object] => !!x[1]);
    this.storage.removeMany(old.map(([k]) => k));
    this.toast.show('اتمسحت الخطة', () => this.storage.putMany(old));
  }

  /** Old wSetCfg(ch) */
  setConfig(changes: Partial<WeightConfig>): void {
    this.storage.put('w-cfg', { ...this.config(), ...changes });
  }

  /** Saves only the given fields over the saved record (calorie calculator, like the old code). */
  patchSavedConfig(changes: Partial<WeightConfig>): void {
    this.storage.put('w-cfg', { ...(this.storage.get('w-cfg') ?? {}), ...changes });
  }

  /** Old wEnsure(): save the defaults once, so the start date stays fixed. */
  private ensureConfig(): void {
    if (!this.storage.get('w-cfg')) this.storage.put('w-cfg', this.config());
  }

  /** Old wSetLog(w, v): weight of week w, null to clear it. */
  setWeekWeight(w: number, kg: number | null): void {
    this.ensureConfig();
    const o = { ...this.log() };
    if (kg == null) delete o[w];
    else o[w] = kg;
    this.storage.put('w-log', { v: o });
  }

  /** Old wToggle(t, k): tick/untick a day ("w-d") in the daily tracking or the gym. */
  toggleDay(type: WeightDayType, key: string): void {
    this.ensureConfig();
    const d = structuredClone(this.days());
    if (d[type][key]) delete d[type][key];
    else d[type][key] = 1;
    this.storage.put('w-days', d);
  }

  /** Old wSync(k, t, on): keep the daily tracking tick in step with the today card. */
  private syncDay(dayKey: string, type: WeightDayType, on: boolean): void {
    const n = planPosition(this.config(), dayKey);
    if (!n) return;
    const kk = n.w + '-' + n.d, d = structuredClone(this.days());
    if (!!d[type][kk] === on) return;
    this.ensureConfig();
    if (on) d[type][kk] = 1;
    else delete d[type][kk];
    this.storage.put('w-days', d);
  }

  /** Old wresetYes: clear weights and ticked days, with undo. */
  resetLog(): void {
    const ol = this.storage.get('w-log'), od = this.storage.get('w-days');
    this.storage.removeMany(['w-log', 'w-days']);
    this.toast.show('اتمسحت الأوزان والأيام', () => {
      if (ol) this.storage.put('w-log', ol);
      if (od) this.storage.put('w-days', od);
    });
  }

  /* ---------- the today card (day record fields) ---------- */

  /** Old 'wal': food chip, same chip again clears it. */
  setFood(dayKey: string, v: number): void {
    this.dayRecords.update(dayKey, (x) => { if (x['wa'] === v) delete x['wa']; else x['wa'] = v; });
  }

  /** Old 'wcup': tapping the last filled cup empties it. */
  tapCup(dayKey: string, v: number): void {
    const cu = this.day(dayKey)['cups'] || 0, n = cu === v ? v - 1 : v;
    this.dayRecords.update(dayKey, (x) => { if (n) x['cups'] = n; else delete x['cups']; });
    this.syncDay(dayKey, 'water', n >= cupsPerDay(this.config()));
  }

  /** Old 'wslp': ± half an hour, starting at 7. */
  stepSleep(dayKey: string, delta: number): void {
    const cur = this.day(dayKey)['sl'], n = cur ? Math.max(0, Math.min(16, cur + delta)) : 7;
    this.dayRecords.update(dayKey, (x) => { if (n) x['sl'] = n; else delete x['sl']; });
  }

  /** Old wChange 'wmin' / 'wstp': walking minutes or steps. */
  setWalk(dayKey: string, field: 'wmin' | 'wstp', text: string): void {
    const n = Math.max(0, parseInt(text) || 0);
    this.dayRecords.update(dayKey, (x) => { if (n) x[field] = n; else delete x[field]; });
    if (field === 'wmin') this.syncDay(dayKey, 'walk', n >= this.config().walk);
  }

  /* ---------- meal swaps and lifts ---------- */

  /** Old 'wswc': choose a swap, '' to go back to the original. */
  setSwap(id: string, name: string): void {
    const s = { ...this.swaps() };
    if (name) s[id] = name;
    else delete s[id];
    this.storage.put('w-swap', { s });
  }

  /** Old 'wlift': today's weight for an exercise (keeps the last 30). */
  setLift(id: string, text: string): void {
    const v = parseFloat(text), t = todayKey(), l = { ...this.lifts() }, L = [...(l[id] ?? [])];
    if (L.length && L[L.length - 1][0] === t) L.pop();
    if (v > 0) L.push([t, round1(v)]);
    l[id] = L.slice(-30);
    this.storage.put('w-lift', { l });
  }
}

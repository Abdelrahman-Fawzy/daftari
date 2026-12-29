import { Injectable, computed, inject, signal } from '@angular/core';
import { CalendarService } from '../../../core/state/calendar.service';
import { StorageService } from '../../../core/storage/storage.service';
import { ToastService } from '../../../core/ui/toast.service';
import { fromDayKey } from '../../../core/utils/date.utils';
import { computeRamadanInfo, daysToNextRamadan, nightEveKey, ramadanDayNumber, ramadanDays } from '../domain/ramadan-calendar';
import { qadaProgress, ramadanStats, shawwalProgress } from '../domain/ramadan-progress';
import { parseWholeNumber } from '../domain/ramadan-text';
import { DayReader, RamadanConfig, RamadanDay, RamadanGoals, RamadanInfo } from '../domain/ramadan.models';
import { QiyamNightsReader } from './qiyam-nights.reader';
import { RamadanClock } from './ramadan-clock.service';

/** Shared empty objects, so computed() values stay equal when nothing is saved. */
const NO_CONFIG: RamadanConfig = {};
const NO_DAY: RamadanDay = {};
const NO_GOALS: RamadanGoals = {};

/** Flags toggled by a single button (old rmlq, rmit, rmsl, rmsw, rmqd, rmtrm). */
export type RamadanFlag = 'lq' | 'it' | 'sl' | 'sw' | 'qd' | 'trm';

/** Which today card to show (null = none). */
export type RamadanTodayKind = 'pre' | 'post' | 'ram' | null;

/**
 * Reads and writes everything of the Ramadan section ("rd-", "rm-<year>", "rm-cfg")
 * and holds the actions of the old rmEvent / rmSubmit.
 */
@Injectable({ providedIn: 'root' })
export class RamadanStore {
  private readonly storage = inject(StorageService);
  private readonly clock = inject(RamadanClock);
  private readonly cal = inject(CalendarService);
  private readonly toast = inject(ToastService);
  private readonly qiyamReader = inject(QiyamNightsReader);

  /** Old: rmCfg() */
  readonly config = computed(() => this.storage.get<RamadanConfig>('rm-cfg') ?? NO_CONFIG);

  /** Old: rmInfo(). Re-runs only when rm-cfg or the date changes. */
  readonly info = computed<RamadanInfo | null>(() => computeRamadanInfo(this.config(), fromDayKey(this.clock.todayKey())));

  /** Old: rmToGo() */
  readonly daysToRamadan = computed(() => daysToNextRamadan(this.info(), this.config(), fromDayKey(this.clock.todayKey())));

  readonly todayKey = this.clock.todayKey;

  /** One day's record. Old: rd(k) */
  rd(k: string): RamadanDay {
    return this.storage.get<RamadanDay>('rd-' + k) ?? NO_DAY;
  }
  readonly reader: DayReader = (k) => this.rd(k);

  /** Change a copy of a day's record and save it. Old: rdSet(k, fn) */
  rdSet(k: string, change: (o: RamadanDay) => void): void {
    const o = { ...this.rd(k) };
    change(o);
    this.storage.put('rd-' + k, o);
  }

  /** This Ramadan's goals. Old: rmG(R) */
  readonly goals = computed<RamadanGoals>(() => {
    const R = this.info();
    return (R && this.storage.get<RamadanGoals>('rm-' + R.y)) || NO_GOALS;
  });

  /** Old: rmGset(R, changes) */
  private setGoals(changes: RamadanGoals): void {
    const R = this.info();
    if (R) this.storage.put('rm-' + R.y, { ...this.goals(), ...changes });
  }

  private setConfig(changes: RamadanConfig): void {
    this.storage.put('rm-cfg', { ...this.config(), ...changes });
  }

  /** Old: rmQada(R) */
  readonly qada = computed(() => {
    const R = this.info();
    if (!R) return null;
    const made = this.storage.list<RamadanDay>('rd-').filter((x) => x.qd).map((x) => x.k!.slice(3));
    return qadaProgress(R, this.reader, made);
  });

  /** The section shows in Sha'ban, Ramadan and Shawwal, or while make-up fasts are left. Old: rmActive() */
  readonly active = computed(() => {
    try {
      const R = this.info();
      if (!R) return false;
      return R.phase !== 'off' || (this.qada()?.left ?? 0) > 0;
    } catch {
      return false;
    }
  });

  /** Old: rmShw(R) */
  readonly shawwal = computed(() => {
    const R = this.info();
    return R ? shawwalProgress(R, this.reader, this.todayKey()) : null;
  });

  /** Old: rmStats(R) */
  readonly stats = computed(() => {
    const R = this.info();
    return R ? ramadanStats(R, this.goals(), this.reader, (e) => this.qiyamReader.get(e), this.todayKey()) : null;
  });

  /** Every night of the month with its qiyam (NT in the old vRamadan). */
  readonly nights = computed(() => {
    const R = this.info();
    if (!R) return [];
    const tk = this.todayKey();
    return Array.from({ length: R.len }, (_, idx) => {
      const i = idx + 1, e = nightEveKey(R, i);
      return { i, e, g: this.qiyamReader.get(e), fut: e > tk, m: !!this.rd(e).trm };
    });
  });

  /** Old: rmDN(R, k) */
  dayNumber(k: string): number {
    const R = this.info();
    return R ? ramadanDayNumber(R, k) : 0;
  }

  /** The night picked in "العشر الأواخر" (old module variable rmNightSel). */
  readonly selectedNight = signal<number | null>(null);

  /** Which branch of the old rmToday(k) applies (null = it returned ''). */
  todayCardKind(k: string): RamadanTodayKind {
    const R = this.info();
    if (!R) return null;
    if (R.phase === 'pre') return 'pre';
    if (R.phase === 'post' || (!ramadanDayNumber(R, k) && R.phase !== 'ram')) {
      return this.shawwal()!.can || this.qada()!.left ? 'post' : null;
    }
    return ramadanDayNumber(R, k) ? 'ram' : null;
  }

  /* ---------- actions (old rmEvent) ---------- */

  /** rmf: tap again to clear. */
  toggleFast(k: string, v: 'y' | 'x'): void {
    this.rdSet(k, (o) => { if (o.f === v) delete o.f; else o.f = v; });
  }

  /** rmday: show that day. */
  openDay(k: string): void {
    this.cal.day.set(fromDayKey(k));
  }

  /** rmwp: "بعد الفجر" chips add/remove `per` pages. */
  toggleAfterPrayer(k: string, p: string, per: number): void {
    this.rdSet(k, (o) => {
      o.wp = { ...(o.wp || {}) };
      if (o.wp[p]) { delete o.wp[p]; o.pg = Math.max(0, (o.pg || 0) - per); }
      else { o.wp[p] = true; o.pg = (o.pg || 0) + per; }
    });
  }

  /** rmtf */
  addIftar(k: string, n: number): void {
    this.rdSet(k, (o) => { o.tf = Math.max(0, (o.tf || 0) + n); });
  }

  /** rmlq, rmit, rmsl, rmsw, rmqd, rmtrm */
  toggleFlag(k: string, f: RamadanFlag): void {
    this.rdSet(k, (o) => { o[f] = !o[f]; });
    if (f === 'sw' && this.rd(k).sw && (this.shawwal()?.n ?? 0) >= 6) {
      setTimeout(() => this.toast.show('كمّلت الست من شوال، تقبّل الله 🎉'), 60);
    }
  }

  /** rmum: only one umrah is kept per Ramadan. */
  toggleUmrah(k: string): void {
    const R = this.info();
    if (!R) return;
    const has = ramadanDays(R).find((x) => this.rd(x).um);
    if (has) this.rdSet(has, (o) => { delete o.um; });
    else this.rdSet(k, (o) => { o.um = true; });
  }

  /** rmtest: '' turns test mode off. */
  setTest(v: string): void {
    const c = { ...this.config() };
    if (v) c.test = v;
    else delete c.test;
    this.storage.put('rm-cfg', c);
    this.selectedNight.set(null);
    this.cal.day.set(new Date());
  }

  /** rmadj */
  setAdjust(v: number): void {
    this.setConfig({ adj: v });
  }

  /** rmlen */
  setLength(v: number): void {
    this.setConfig({ len: v, y: this.info()?.y });
  }

  /** rmfitp */
  toggleFitrPaid(): void {
    const f = this.goals().fitr || {};
    this.setGoals({ fitr: { ...f, paid: !f.paid } });
  }

  /** data-rmi inputs (pages read, charity): typing pages clears the chips. Returns the saved value. */
  setNumber(k: string, field: 'pg' | 'sd', text: string): number {
    const v = Math.min(100000, parseWholeNumber(text));
    this.rdSet(k, (o) => {
      o[field] = v;
      if (field === 'pg') o.wp = {};
    });
    return v;
  }

  /* ---------- forms (old rmSubmit) ---------- */

  /** rmgoals */
  saveGoals(v: Record<string, FormDataEntryValue>): void {
    if (!this.info()) return;
    this.setGoals({
      kh: Math.min(5, Math.max(1, parseInt(String(v['kh'])) || 1)),
      qlv: Math.min(3, Math.max(1, parseInt(String(v['qlv'])) || 1)),
      tft: parseWholeNumber(v['tft']),
      sdt: parseWholeNumber(v['sdt']),
      hb: String(v['hb'] || '').trim().slice(0, 40),
    });
    this.toast.show('اتحفظت أهدافك، بلّغك الله رمضان');
  }

  /** rmfitr */
  saveFitr(v: Record<string, FormDataEntryValue>): void {
    if (!this.info()) return;
    this.setGoals({ fitr: { ...(this.goals().fitr || {}), n: parseWholeNumber(v['n']), amt: parseWholeNumber(v['amt']) } });
  }
}

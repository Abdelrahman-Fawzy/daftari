import { Injectable, computed, inject } from '@angular/core';
import { DayRecordRepository } from '../../../core/day/day-record.repository';
import { AppSettings, SettingsService } from '../../../core/settings/settings.service';
import { StorageService } from '../../../core/storage/storage.service';
import { ToastService } from '../../../core/ui/toast.service';
import { addDays, formatDay, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { arNum, uid } from '../../../core/utils/number.utils';
import { Habit, HabitData, HabitDay } from '../domain/habit.model';
import * as R from '../domain/habit-rules';

/** The fields of the add/edit form. Old: hRead() result */
export type HabitFormValue = Pick<Habit, 'name' | 'type' | 'cat' | 'n' | 'unit' | 'days' | 'per' | 'time'>;

/**
 * Habits: the list (in settings, cfg().habits) and the daily values (day records, field `h`).
 * Wraps the pure rules with the app's data, and holds every action of the habits screens.
 */
@Injectable({ providedIn: 'root' })
export class HabitsService {
  private readonly settings = inject(SettingsService);
  private readonly days = inject(DayRecordRepository);
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);

  /** Old: cfg().habits */
  readonly habits = computed(() => this.settings.settings().habits as unknown as Habit[]);

  /** First day with saved data, or today. Old: firstK() */
  private readonly firstKey = computed(() => {
    let m = toDayKey(new Date());
    for (const k of this.storage.keys()) if (k.startsWith('d-') && k.slice(2) < m) m = k.slice(2);
    return m;
  });

  /** What the pure rules read. Reading it inside computed() tracks the storage. */
  readonly data = computed<HabitData>(() => ({
    day: (k) => this.days.get(k),
    hasDay: (k) => this.storage.has('d-' + k),
    firstKey: this.firstKey(),
    quitCutoff: String(this.settings.settings()['qcut'] || ''),
  }));

  /* ---------- reading (old names in comments; used by other features via habits.api.ts) ---------- */

  /** Old: hById */
  byId(id: string | null | undefined): Habit | undefined {
    return this.habits().find((h) => h.id === id);
  }
  /** Old: hS */
  start(h: Habit): string {
    return R.habitStart(h, this.data());
  }
  /** Old: hVal */
  value(d: HabitDay, id: string): number {
    return R.habitValue(d, id);
  }
  /** Old: hDoneD */
  isDoneOnDay(h: Habit, d: HabitDay, k?: string): boolean {
    return R.isDoneOnDay(h, d, k, this.data());
  }
  /** Old: hDone */
  isDone(h: Habit, k: string): boolean {
    return R.isDone(h, k, this.data());
  }
  /** Old: hSch */
  isScheduled(h: Habit, dt: Date): boolean {
    return R.isScheduled(h, dt, this.data());
  }
  /** Old: hStreakH */
  streak(h: Habit): number {
    return R.currentStreak(h, this.data());
  }
  /** Old: hBestH */
  best(h: Habit): number {
    return R.bestStreak(h, this.data());
  }
  /** Old: streak(id) */
  streakById(id: string): number {
    const h = this.byId(id);
    return h ? this.streak(h) : 0;
  }
  /** Old: best(id) */
  bestById(id: string): number {
    const h = this.byId(id);
    return h ? this.best(h) : 0;
  }

  /** Habits done / due on a day (habits due by hSch, as in the old stats and home). */
  dayCounts(k: string): { done: number; total: number } {
    const dt = fromDayKey(k), d = this.days.get(k);
    const due = this.habits().filter((h) => this.isScheduled(h, dt));
    return { done: due.filter((h) => this.isDoneOnDay(h, d, k)).length, total: due.length };
  }

  /** The habits area of the day score: done / due × 100, or null when nothing is due. Old: stAreas(k).h */
  dayPercent(k: string): number | null {
    const { done, total } = this.dayCounts(k);
    return total ? (done / total) * 100 : null;
  }

  /* ---------- daily values ---------- */

  /** Old: hTap */
  tap(k: string, id: string, dir?: R.TapDirection): void {
    const h = this.byId(id);
    if (!h) return;
    this.setValue(k, id, R.nextTapValue(h, R.habitValue(this.days.get(k), id), dir));
  }

  /** "+50" on a big-amount habit. Old: data-a="hadd" */
  addAmount(k: string, id: string, step: number): void {
    this.setValue(k, id, R.habitValue(this.days.get(k), id) + (step || 1));
  }

  /** "خلصتها": full target, or back to 0. Old: data-a="hfull" */
  toggleFull(k: string, id: string): void {
    const h = this.byId(id);
    if (!h) return;
    const n = R.target(h);
    this.setValue(k, id, R.habitValue(this.days.get(k), id) >= n ? 0 : n);
  }

  /** Save a value, and cheer on a new record or a reached target. Old: hSetV */
  setValue(k: string, id: string, raw: unknown): void {
    const h = this.byId(id);
    if (!h) return;
    const bestBefore = this.best(h), wasDone = this.isDone(h, k);
    const v = Math.max(0, Math.min(1e6, Math.round(+(raw as number) || 0)));
    // Recording a day before the habit's start moves the start back.
    if (v && h.since && k < h.since) this.saveHabits(this.habits().map((y) => (y.id === id ? { ...y, since: k } : y)));
    this.days.update(k, (d) => {
      if (v) d.h[id] = v;
      else delete d.h[id];
    });
    if (h.type === 'quit' && v === 1) {
      this.toast.show('ولا يهمك، ابدأ من جديد.');
      return;
    }
    const fresh = this.byId(id) ?? h;
    if (!wasDone && this.isDone(fresh, k)) {
      const s = this.streak(fresh);
      if (s > bestBefore && s >= 3) this.toast.show(`رقم قياسي جديد في «${h.name}»: ${arNum(s)} ${R.streakUnit(h)} ورا بعض!`);
      else if (R.target(h) > 1) this.toast.show('عاش! وصلت لهدف «' + h.name + '»');
    }
  }

  /** The day note under today's habits. Old: data-a="dnote" */
  setNote(k: string, text: string): void {
    const t = text.trim();
    this.days.update(k, (d) => {
      if (t) d['note'] = t;
      else delete d['note'];
    });
  }

  /* ---------- the habit list ---------- */

  /** Old: submit of form "habit" */
  add(v: HabitFormValue): void {
    this.saveHabits([...this.habits(), { id: 'h' + uid(), since: toDayKey(new Date()), ...v }]);
  }

  /** Old: submit of form "hedit" */
  edit(id: string, v: HabitFormValue): void {
    this.saveHabits(this.habits().map((h) => (h.id === id ? { ...h, ...v } : h)));
    this.toast.show('اتحفظ');
  }

  /** Swap with the habit above (-1) or below (+1). Old: hup / hdn */
  move(i: number, by: -1 | 1): void {
    const hs = [...this.habits()], j = i + by;
    if (j < 0 || j >= hs.length) return;
    [hs[i], hs[j]] = [hs[j], hs[i]];
    this.saveHabits(hs);
  }

  /** Pause from today, or resume (closing the pause yesterday). Old: hpz */
  togglePause(id: string): void {
    const h = this.byId(id);
    if (!h) return;
    const pause = !R.isPausedNow(h);
    this.saveHabits(this.habits().map((x) => (x.id === id ? this.withPause(x, pause) : x)));
    this.toast.show(pause ? 'اتوقفت «' + h.name + '» مؤقتًا' : 'رجعت «' + h.name + '»');
  }

  /** "وقّف الكل مؤقتًا" / "شغّل الكل", with undo. */
  setAllPaused(pause: boolean): void {
    const old = this.habits();
    this.saveHabits(old.map((h) => this.withPause(h, pause)));
    this.toast.show(pause ? 'كل العادات اتوقفت مؤقتًا' : 'كل العادات اشتغلت', () => this.saveHabits(old));
  }

  /** Every paused habit starts again by itself on `day`; '' removes the date (paused until resumed by hand). */
  setResumeDay(day: string): void {
    const tk = toDayKey(new Date());
    if (day && day <= tk) {
      this.toast.show('اختار يوم بعد النهارده');
      return;
    }
    const old = this.habits(), to = day ? toDayKey(addDays(fromDayKey(day), -1)) : '';
    this.saveHabits(
      old.map((h) => (R.isPausedNow(h) ? { ...h, pz: h.pz!.map(([f, t]): [string, string] => (tk >= f && (!t || tk <= t) ? [f, to] : [f, t])) } : h)),
    );
    this.toast.show(day ? 'العادات هترجع لوحدها ' + formatDay(fromDayKey(day)) : 'اتلغى الميعاد', () => this.saveHabits(old));
  }

  private withPause(h: Habit, pause: boolean): Habit {
    if (R.isPausedNow(h) === pause) return h;
    const tk = toDayKey(new Date()), pz = [...(h.pz || [])];
    if (pause) pz.push([tk, '']);
    else {
      const l = pz[pz.length - 1];
      // Paused and resumed the same day: drop the pause.
      if (l[0] === tk) pz.pop();
      else pz[pz.length - 1] = [l[0], toDayKey(addDays(new Date(), -1))];
    }
    return { ...h, pz };
  }

  /** Delete with undo. Old: hdel */
  remove(i: number): void {
    const old = this.habits(), hs = [...old];
    const [h] = hs.splice(i, 1);
    if (!h) return;
    this.saveHabits(hs);
    this.toast.show('اتمسحت العادة: ' + h.name, () => this.saveHabits(old));
  }

  /** Add a suggested habit. Old: data-a="sug" */
  addSuggestion(name: string): void {
    const hs = this.habits();
    if (hs.some((h) => h.name === name)) return;
    this.saveHabits([...hs, { id: 'h' + uid(), name, since: toDayKey(new Date()) }]);
    this.toast.show('اتضافت: ' + name);
  }

  private saveHabits(habits: Habit[]): void {
    this.settings.update({ habits: habits as unknown as AppSettings['habits'] });
  }
}

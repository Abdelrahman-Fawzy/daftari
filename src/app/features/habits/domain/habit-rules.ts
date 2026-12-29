/**
 * Habit rules: when a habit is due, when it counts as done, streaks.
 * Pure functions ported one-to-one from the old 05-habits.js (old names in comments).
 * "Today" is always the real today (new Date()), like the old app.
 */
import { WEEKDAY_NAMES, WEEKDAY_ORDER, addDays, fromDayKey, toDayKey, weekRange } from '../../../core/utils/date.utils';
import { arNum, percent } from '../../../core/utils/number.utils';
import { HABIT_BIG, Habit, HabitData, HabitDay } from './habit.model';

const today = () => toDayKey(new Date());

/** "١٧ ديسمبر". Old: fD */
export const shortDate = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });

/** Daily target (1 when not set). */
export const target = (h: Habit) => h.n || 1;

/** First day the habit counts. Old: hS */
export const habitStart = (h: Habit, x: HabitData) => h.since || x.firstKey;

/** The saved value of a habit on a day (old `true` = 1). Old: hVal */
export function habitValue(d: HabitDay, id: string): number {
  const v = (d.h || {})[id];
  return v === true ? 1 : +(v as number) || 0;
}

/** Old: hPaused */
export const isPausedOn = (h: Habit, k: string) => (h.pz || []).some(([f, t]) => k >= f && (!t || k <= t));

/** Old: hPausedNow */
export const isPausedNow = (h: Habit) => isPausedOn(h, today());

/** The day a paused habit starts again by itself, '' when it isn't paused or has no date. */
export function resumeDay(h: Habit): string {
  const k = today(), now = (h.pz || []).find(([f, t]) => k >= f && (!t || k <= t));
  return now?.[1] ? toDayKey(addDays(fromDayKey(now[1]), 1)) : '';
}

/** A quit habit counts as clean when marked ✓, or when unmarked before the cutoff day. Old: qClean */
export const isQuitClean = (v: number, k: string, cutoff: string) => v === 2 || (!v && !!k && k < cutoff);

/** Old: hDoneD */
export function isDoneOnDay(h: Habit, d: HabitDay, k: string | undefined, x: HabitData): boolean {
  const v = habitValue(d, h.id);
  return h.type === 'quit' ? isQuitClean(v, k || (d.k ? String(d.k).slice(2) : ''), x.quitCutoff) : v >= target(h);
}

/** Old: hDone */
export const isDone = (h: Habit, k: string, x: HabitData) => isDoneOnDay(h, x.day(k), k, x);

/** Is the habit due on this date? "N times a week" habits count only the days they were done. Old: hSch */
export function isScheduled(h: Habit, dt: Date, x: HabitData): boolean {
  const k = toDayKey(dt);
  const start = habitStart(h, x);
  if (start && k < start) return false;
  if (isPausedOn(h, k)) return false;
  if (h.per) return isDone(h, k, x);
  return !h.days || h.days.length === 7 || h.days.includes(dt.getDay());
}

/** Is the habit on the list of this weekday (ignores start and pauses)? */
export const isOnWeekday = (h: Habit, dt: Date) => !!h.per || !h.days || h.days.length === 7 || h.days.includes(dt.getDay());

/** Days done in the week of `dt` (up to today). Old: hWeekCnt */
export function weekCount(h: Habit, dt: Date, x: HabitData): number {
  const [f] = weekRange(dt);
  let c = 0;
  for (let i = 0; i < 7; i++) {
    const d = addDays(f, i);
    if (toDayKey(d) > today()) break;
    if (isDone(h, toDayKey(d), x)) c++;
  }
  return c;
}

/** Current streak, in days (or weeks for "N times a week"). Old: hStreakH */
export function currentStreak(h: Habit, x: HabitData): number {
  const start = habitStart(h, x);
  if (h.per) {
    let w = new Date(), n = 0;
    if (weekCount(h, w, x) < h.per) w = addDays(w, -7);
    for (let i = 0; i < 260; i++) {
      const [f] = weekRange(w);
      if (start && toDayKey(addDays(f, 6)) < start) break;
      if (weekCount(h, w, x) >= h.per) n++;
      // A week fully inside a pause doesn't break the streak.
      else if (!(h.pz || []).some(([a, b]) => a <= toDayKey(f) && (!b || b >= toDayKey(addDays(f, 6))))) break;
      w = addDays(w, -7);
    }
    return n;
  }
  let d = new Date(), n = 0;
  if (!(isScheduled(h, d, x) && isDone(h, today(), x))) d = addDays(d, -1);
  for (let i = 0; i < 1500; i++) {
    const k = toDayKey(d);
    if (start && k < start) break;
    if (!start && h.type !== 'quit' && !x.hasDay(k) && !isScheduled(h, d, x)) break;
    if (isScheduled(h, d, x)) {
      if (isDone(h, k, x)) n++;
      else break;
    }
    d = addDays(d, -1);
  }
  return n;
}

/** Longest streak ever. Old: hBestH */
export function bestStreak(h: Habit, x: HabitData): number {
  const st = habitStart(h, x), tk = today();
  let b = 0, c = 0;
  if (h.per) {
    for (let w = weekRange(fromDayKey(st))[0]; toDayKey(w) <= tk; w = addDays(w, 7)) {
      if (weekCount(h, w, x) >= h.per) {
        c++;
        b = Math.max(b, c);
      } else if (toDayKey(addDays(w, 6)) < tk) c = 0;
    }
    return b;
  }
  for (let d = fromDayKey(st); toDayKey(d) <= tk; d = addDays(d, 1)) {
    if (!isScheduled(h, d, x)) continue;
    if (isDone(h, toDayKey(d), x)) {
      c++;
      b = Math.max(b, c);
    } else if (toDayKey(d) < tk) c = 0;
  }
  return b;
}

/** Missed the last two due days. Old: hRisk */
export function isAtRisk(h: Habit, x: HabitData): boolean {
  if (h.per || h.type === 'quit' || isPausedNow(h)) return false;
  const start = habitStart(h, x);
  let d = addDays(new Date(), -1), miss = 0, seen = 0;
  for (let i = 0; i < 14 && seen < 2; i++) {
    if (start && toDayKey(d) < start) break;
    if (isScheduled(h, d, x)) {
      seen++;
      if (!isDone(h, toDayKey(d), x)) miss++;
    }
    d = addDays(d, -1);
  }
  return seen === 2 && miss === 2;
}

/** Old: hUnit */
export const streakUnit = (h: Habit) => (h.type === 'quit' ? 'يوم' : h.per ? 'أسبوع' : 'يوم');

/** "كل يوم" / "٣ مرات في الأسبوع" / "السبت، الاتنين". Old: hFreq */
export function frequencyText(h: Habit): string {
  if (h.per) return `${arNum(h.per)} مرات في الأسبوع`;
  if (!h.days || h.days.length === 7) return 'كل يوم';
  return h.days
    .slice()
    .sort((a, b) => WEEKDAY_ORDER.indexOf(a) - WEEKDAY_ORDER.indexOf(b))
    .map((i) => WEEKDAY_NAMES[i])
    .join('، ');
}

/** A round "+" step for big amounts (about a tenth of the target). Old: hStep */
export function bigStep(n: number): number {
  const x = n / 10, p = Math.pow(10, Math.floor(Math.log10(x))), m = x / p;
  return Math.max(1, m >= 5 ? 5 * p : m >= 2 ? 2 * p : p);
}

/**
 * The value after a tap. Old: hTap
 *  dir: undefined/1 = add one, -1 = remove one, 'c' = month-table cell, 'ok' = quit circle.
 */
export type TapDirection = 1 | -1 | 'c' | 'ok' | undefined;
export function nextTapValue(h: Habit, cur: number, dir: TapDirection): number {
  const n = target(h);
  if (h.type === 'quit') {
    if (dir === 'ok') return cur === 2 ? 0 : 2;
    if (dir === 'c') return cur === 0 ? 2 : cur === 2 ? 1 : 0;
    return cur === 1 ? 0 : 1;
  }
  if (n === 1) return cur ? 0 : 1;
  if (dir === 'c') return cur >= n ? 0 : n > HABIT_BIG ? n : cur + 1;
  return Math.max(0, cur + (dir === -1 ? -1 : 1));
}

/* ---------- small view models (computed here so templates stay simple) ---------- */

export interface WeekStripDay {
  /** '' | 'on' | 'pt' | 'x', plus ' cur' / ' fut'. */
  cls: string;
  name: string;
}

/** The 7-day bar under a habit card. Old: hWeekStrip */
export function weekStrip(h: Habit, k: string, x: HabitData): WeekStripDay[] {
  const [f] = weekRange(fromDayKey(k)), tk = today(), start = habitStart(h, x);
  const out: WeekStripDay[] = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(f, i), dk = toDayKey(d), fut = dk > tk;
    let c = '';
    if (!fut && (!start || dk >= start) && !isPausedOn(h, dk)) {
      const v = habitValue(x.day(dk), h.id);
      if (h.type === 'quit') c = v === 1 ? 'x' : isQuitClean(v, dk, x.quitCutoff) ? 'on' : '';
      else c = v >= target(h) ? 'on' : v ? 'pt' : '';
    }
    out.push({ cls: `hwd ${c}${dk === k ? ' cur' : ''}${fut ? ' fut' : ''}`, name: WEEKDAY_NAMES[d.getDay()] });
  }
  return out;
}

/** The year heat map (one cell per day, Saturday-first weeks). Old: hHeat */
export function yearHeat(h: Habit, x: HabitData): Array<{ cls: string; title: string }> {
  const tk = today(), end = new Date(), start = weekRange(addDays(end, -364))[0], last = toDayKey(weekRange(end)[1]);
  const hs = habitStart(h, x), cells: Array<{ cls: string; title: string }> = [];
  for (let d = new Date(start); toDayKey(d) <= last; d = addDays(d, 1)) {
    const k = toDayKey(d), fut = k > tk;
    let c = 'off';
    if (!fut && (!hs || k >= hs)) {
      if (isPausedOn(h, k)) c = 'pz';
      else {
        const v = habitValue(x.day(k), h.id), n = target(h);
        if (h.type === 'quit') c = v === 1 ? 'miss' : v === 2 || (k < x.quitCutoff && (x.hasDay(k) || hs)) ? 'on' : 'off';
        else if (v >= n) c = 'on';
        else if (v) c = 'pt';
        else if (isScheduled(h, d, x) || (!h.per && (!h.days || h.days.includes(d.getDay())))) c = h.per ? 'off' : 'miss';
      }
    }
    cells.push({ cls: fut ? 'fut' : c, title: shortDate(d) });
  }
  return cells;
}

export interface WeekdayInsight {
  quit: boolean;
  best: string;
  bestPercent: number;
  worst: string;
  worstPercent: number;
}

/** Best and worst weekday over the last 90 days. Old: hWeekdays */
export function weekdayInsight(h: Habit, x: HabitData): WeekdayInsight | null {
  const r = WEEKDAY_ORDER.map((i) => ({ i, s: 0, d: 0 })), start = habitStart(h, x);
  for (let d = addDays(new Date(), -90); toDayKey(d) <= today(); d = addDays(d, 1)) {
    if (start && toDayKey(d) < start) continue;
    if (!h.per && !isScheduled(h, d, x)) continue;
    const o = r.find((y) => y.i === d.getDay())!;
    o.s++;
    if (isDone(h, toDayKey(d), x)) o.d++;
  }
  const v = r.filter((o) => o.s >= 2).map((o) => ({ ...o, p: percent(o.d, o.s) }));
  if (v.length < 3) return null;
  const b = v.reduce((a, c) => (c.p > a.p ? c : a)), w = v.reduce((a, c) => (c.p < a.p ? c : a));
  if (b.p === w.p) return null;
  return { quit: h.type === 'quit', best: WEEKDAY_NAMES[b.i], bestPercent: b.p, worst: WEEKDAY_NAMES[w.i], worstPercent: w.p };
}

/** Done / due days in a month (s = 0 for "N times a week"). Old: mRate inside vHabits */
export function monthRate(h: Habit, days: Date[], x: HabitData): { d: number; s: number } {
  let s = 0, d = 0;
  for (const dt of days) {
    if (toDayKey(dt) > today()) continue;
    if (h.per) {
      if (isDone(h, toDayKey(dt), x)) d++;
      continue;
    }
    if (isScheduled(h, dt, x)) {
      s++;
      if (isDone(h, toDayKey(dt), x)) d++;
    }
  }
  return h.per ? { d, s: 0 } : { d, s };
}

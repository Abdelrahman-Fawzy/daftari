/**
 * Missed prayers to make up: how many are owed (from periods of years, months and days,
 * plus single ones), how many were made up, and when they will be finished.
 * Pure functions, no Angular, no storage.
 */
import { addDays, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { PRAYERS, PrayerDay, PrayerId } from './prayer.rules';

/** g = Gregorian, h = Hijri */
export type QadaCalendar = 'g' | 'h';
/** Average length of a year in each calendar. */
const YEAR_DAYS: Record<QadaCalendar, number> = { g: 365.25, h: 354.367 };

/** What the user types in the calculator. */
export interface QadaInput {
  cal: QadaCalendar;
  y: number;
  m: number;
  d: number;
  /** exact dates, used instead of y / m / d (both days included) */
  from?: string;
  to?: string;
  /** a woman's excused days a month, not made up */
  ex: number;
  /** the prayers missed in this period */
  ps: PrayerId[];
}

/** A saved period: the input and the days it came to. */
export interface QadaPeriod extends QadaInput {
  id: string;
  days: number;
}

/** The saved "qada" record. */
export interface QadaRecord {
  /** single missed prayers, per prayer (all that the older versions had) */
  init: Record<string, number | string>;
  per?: QadaPeriod[];
  /** the plan: days of prayers to make up every day */
  plan?: number;
  /** the day the user starts making up, '' or missing = not chosen */
  start?: string;
  /** prayers made up for the finished counts, so they are not taken off a new one */
  base?: Record<string, number>;
  /** the same per day, for the last days before the count started over: day -> prayer -> number */
  baseOn?: Record<string, Record<string, number>>;
  /** 1 = a finished count the user brought back, so it is not closed by itself again */
  open?: number;
  /** the finished counts, oldest first */
  fin?: QadaFinished[];
}

/** A count that was finished: the day, how many prayers, and what it was (to bring it back). */
export interface QadaFinished {
  day: string;
  n: number;
  rec: Pick<QadaRecord, 'init' | 'per' | 'base' | 'baseOn' | 'start'>;
}

export interface QadaInfo {
  r: Array<{ p: PrayerId; n: string; i: number; dn: number; left: number }>;
  left: number;
  tot: number;
  /** prayers made up per day lately (0 = none) */
  pace: number;
}

/** Years, months and days (or the exact dates) as a number of days, without the excused ones. */
export function qadaDays(x: QadaInput): number {
  const year = YEAR_DAYS[x.cal], month = year / 12;
  let days: number;
  if (x.from || x.to) {
    if (!x.from || !x.to || x.from > x.to) return 0;
    days = Math.round((+fromDayKey(x.to) - +fromDayKey(x.from)) / 864e5) + 1;
  } else days = Math.round(x.y * year + x.m * month) + x.d;
  // Rounded in favour of praying more, not less.
  return Math.ceil(days * (1 - Math.min(x.ex, 15) / (x.from ? YEAR_DAYS.g / 12 : month)));
}

/** Which day of making up `day` is: 1 = the start day, 0 or less = before it. */
export const dayNumber = (start: string, day: string) => Math.round((+fromDayKey(day) - +fromDayKey(start)) / 864e5) + 1;

/**
 * `doneByPrayer` = all qada ever made up, `last30` = the last 30 days, today first (for the pace). Old: qInfo
 * With a start day, the pace is counted from it: `dayNo` = the number of today since the start.
 */
export function qadaInfo(q: QadaRecord, doneByPrayer: Record<string, number>, last30: PrayerDay[], dayNo: number | null = null): QadaInfo {
  const r = PRAYERS.map(([p, n]) => {
    const periods = (q.per || []).reduce((s, x) => s + (x.ps.includes(p) ? x.days : 0), 0);
    const i = (+q.init[p] || 0) + periods, dn = Math.max(0, (doneByPrayer[p] || 0) - (q.base?.[p] || 0));
    return { p, n, i, dn, left: Math.max(0, i - dn) };
  });
  let s = 0, f = 0;
  const recent = dayNo === null ? last30 : last30.slice(0, Math.max(0, dayNo));
  recent.forEach((d, i) => {
    const v = Object.values(d.qd ?? {}).reduce((a, b) => a + b, 0);
    s += v;
    if (v) f = i + 1;
  });
  if (dayNo !== null) f = recent.length;
  return { r, left: r.reduce((a, x) => a + x.left, 0), tot: r.reduce((a, x) => a + x.i, 0), pace: f ? s / f : 0 };
}

/** Everything owed was made up: keeps the count as finished and starts over from zero. */
export function finishQada(
  q: QadaRecord, doneByPrayer: Record<string, number>, day: string, baseOn: Record<string, Record<string, number>>,
): QadaRecord {
  const n = qadaInfo(q, doneByPrayer, []).tot;
  return {
    ...q, init: {}, per: [], start: '', base: { ...doneByPrayer }, baseOn, open: 0,
    fin: [...(q.fin || []), { day, n, rec: { init: q.init, per: q.per || [], base: q.base || {}, baseOn: q.baseOn || {}, start: q.start || '' } }],
  };
}

/** Brings the last finished count back as it was. */
export function reopenQada(q: QadaRecord): QadaRecord {
  const last = q.fin?.at(-1);
  return last ? { ...q, ...last.rec, open: 1, fin: q.fin!.slice(0, -1) } : q;
}

/** Days until the plan is finished: every day, `perDay` of each prayer still owed. */
export const planDays = (q: QadaInfo, perDay: number) => Math.ceil(Math.max(...q.r.map((x) => x.left)) / Math.max(1, perDay));

/** The day the plan ends, when it starts on `from`. */
export const planEnd = (q: QadaInfo, perDay: number, from: string) => toDayKey(addDays(fromDayKey(from), planDays(q, perDay) - 1));

/* ---------- wording ---------- */

/** one, two, 3-10, and from 11 */
type Words = [string, string, string, string];
const YEAR: Words = ['سنة', 'سنتين', 'سنين', 'سنة'];
const MONTH: Words = ['شهر', 'شهرين', 'شهور', 'شهر'];
const DAY: Words = ['يوم', 'يومين', 'أيام', 'يوم'];
const PRAYER: Words = ['صلاة', 'صلاتين', 'صلوات', 'صلاة'];

function count(n: number, w: Words): string {
  if (n === 1) return w[0] + (w === YEAR || w === PRAYER ? ' واحدة' : ' واحد');
  if (n === 2) return w[1];
  const rest = n % 100;
  return `${arNum(n)} ${rest >= 3 && rest <= 10 ? w[2] : w[3]}`;
}
export const daysCount = (n: number) => count(n, DAY);
export const prayersCount = (n: number) => count(n, PRAYER);

/** "٣ سنين وشهرين و٥ أيام" */
export function durationText(y: number, m: number, d: number): string {
  const parts = [y && count(y, YEAR), m && count(m, MONTH), d && count(d, DAY)].filter(Boolean);
  return parts.length ? parts.join(' و') : daysCount(0);
}

/** A number of days as years, months and days. Gives back what qadaDays() was given. */
export function daysToDuration(days: number, cal: QadaCalendar): string {
  const year = YEAR_DAYS[cal], month = year / 12;
  const start = (y: number, m: number) => Math.round(y * year + m * month);
  let y = 0, m = 0;
  while (start(y + 1, 0) <= days) y++;
  while (start(y, m + 1) <= days) m++;
  return durationText(y, m, days - start(y, m));
}

/** "الفجر والعصر", or "كل الصلوات" */
export const prayerNames = (ps: PrayerId[]) =>
  ps.length === PRAYERS.length ? 'كل الصلوات' : PRAYERS.filter(([p]) => ps.includes(p)).map(([, n]) => n).join(' و');

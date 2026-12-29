/**
 * Fasting for the weight plan and the white days (old 31-*.js), plus the small
 * Hijri / Ramadan helpers they need (old hijP, rmInfo, rmDN from 26-رمضان.js).
 */
import { addDays, fromDayKey, toDayKey } from '../../../core/utils/date.utils';

/** Old HMN: Hijri month names. */
export const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];

/** Old WBH: the hadith shown under the white days card. */
export const WHITE_DAYS_HADITH: Array<[string, string]> = [
  ['«صيام ثلاثة أيام من كل شهر صيام الدهر كله»', 'البخاري (١٩٧٩) ومسلم (١١٥٩)'],
  ['«إذا صمت من الشهر ثلاثة أيام فصم ثلاث عشرة، وأربع عشرة، وخمس عشرة»', 'الترمذي (٧٦١)، وحسّنه الألباني'],
];

let hijriParts: Intl.DateTimeFormat | null = null;
try {
  hijriParts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' });
} catch {
  hijriParts = null;
}

/** Old hijP: Hijri {y, m, d} of a date (null if the browser can't). */
export function hijri(d: Date): { y: number; m: number; d: number } | null {
  if (!hijriParts) return null;
  const o: Record<string, number> = {};
  hijriParts.formatToParts(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12)).forEach((p) => {
    if (p.type !== 'literal') o[p.type] = parseInt(p.value);
  });
  return { y: o['year'], m: o['month'], d: o['day'] };
}

/** The Ramadan settings record "rm-cfg" (only the fields used here). */
export interface RamadanConfig {
  test?: string;
  adj?: number;
  len?: number;
  y?: number;
}

export interface RamadanRange {
  start: string;
  len: number;
}

/** Old rmInfo() (only start and length): this year's Ramadan, or the test one. */
export function ramadanRange(c: RamadanConfig): RamadanRange | null {
  const today = new Date();
  if (c.test) {
    const T = c.test;
    const st = T === 'pre' ? addDays(today, 12) : T === 'post' ? addDays(today, -35) : addDays(today, -(parseInt(T) - 1));
    return { start: toDayKey(st), len: 30 };
  }
  const h = hijri(today);
  if (!h) return null;
  const back = h.m >= 9;
  let st: Date | null = null;
  for (let i = 0; i < 400; i++) {
    const d = addDays(today, back ? -i : i), p = hijri(d);
    if (p && p.y === h.y && p.m === 9 && p.d === 1) { st = d; break; }
  }
  if (!st) return null;
  let len = 0;
  while (len < 31) {
    const p = hijri(addDays(st, len));
    if (!p || p.m !== 9) break;
    len++;
  }
  st = addDays(st, c.adj || 0);
  if (c.len && c.y === h.y) len = c.len;
  return { start: toDayKey(st), len };
}

/** Old rmDN: day number in Ramadan (1..len), or 0. */
export function ramadanDay(r: RamadanRange, dayKey: string): number {
  const n = Math.round((fromDayKey(dayKey).getTime() - fromDayKey(r.start).getTime()) / 864e5) + 1;
  return n >= 1 && n <= r.len ? n : 0;
}

/** The "rd-<day>" record: fs = fasting chosen, f = 'x' when a Ramadan day was not fasted. */
export interface FastRecord {
  fs?: boolean;
  f?: string;
}

/** Old wFastOn(k, def): is this day a fasting day for the meal plan? */
export function isFasting(rec: FastRecord, ramadan: RamadanRange | null, dayKey: string, def: boolean): boolean {
  if (rec.fs === true || rec.fs === false) return rec.fs;
  if (ramadan && ramadanDay(ramadan, dayKey)) return rec.f !== 'x';
  return !!def;
}

/** What the white days card shows (old wbCard), or null to hide it. */
export type WhiteDaysInfo =
  | { kind: 'tomorrow'; monthName: string; tomorrowKey: string; on: boolean }
  | { kind: 'tashreeq' }
  | { kind: 'day'; dayKey: string; hDay: number; monthName: string; fasted: number; of: string; on: boolean; label: string };

/** Old wbCard(k) without the HTML. `fastOf(k)` = rd-k.fs === true. */
export function whiteDaysInfo(dayKey: string, ramadan: RamadanRange | null, fastOf: (k: string) => boolean): WhiteDaysInfo | null {
  const date = fromDayKey(dayKey), h = hijri(date);
  if (!h) return null;
  if (ramadan && (ramadanDay(ramadan, dayKey) || ramadanDay(ramadan, toDayKey(addDays(date, 1))))) return null;
  const tk = toDayKey(new Date());
  if (h.d === 12 && dayKey === tk && h.m !== 12) {
    const t = toDayKey(addDays(date, 1));
    return { kind: 'tomorrow', monthName: HIJRI_MONTHS[h.m - 1], tomorrowKey: t, on: fastOf(t) };
  }
  if (h.d < 13 || h.d > 15) return null;
  if (h.m === 12 && h.d === 13) return { kind: 'tashreeq' };
  const ks = [13, 14, 15].map((d) => toDayKey(addDays(date, d - h.d)));
  // 13 Dhul-Hijjah is a tashreeq day, so it does not count.
  const fasted = ks.filter((x, i) => fastOf(x) && !(h.m === 12 && i === 0)).length;
  return {
    kind: 'day', dayKey, hDay: h.d, monthName: HIJRI_MONTHS[h.m - 1], fasted, of: h.m === 12 ? '٢' : '٣',
    on: fastOf(dayKey), label: dayKey === tk ? 'هتصوم النهارده؟' : 'صمت اليوم ده؟',
  };
}

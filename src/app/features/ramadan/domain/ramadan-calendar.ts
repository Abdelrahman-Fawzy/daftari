import { addDays, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { RamadanConfig, RamadanInfo } from './ramadan.models';

/* ---------- Hijri (Umm al-Qura) ---------- */

let hijriNumbers: Intl.DateTimeFormat | null = null;
try {
  hijriNumbers = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' });
} catch {
  hijriNumbers = null;
}

export interface HijriDate { y: number; m: number; d: number; }

/** Hijri year/month/day of a date, or null when the browser has no Hijri calendar. Old: hijP */
export function hijriParts(d: Date): HijriDate | null {
  if (!hijriNumbers) return null;
  const o: Record<string, number> = {};
  hijriNumbers.formatToParts(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12)).forEach((p) => {
    if (p.type !== 'literal') o[p.type] = parseInt(p.value);
  });
  return { y: o['year'], m: o['month'], d: o['day'] };
}

/* ---------- day arithmetic ---------- */

/** Whole days from key a to key b. Old: qlDays */
export const daysBetween = (a: string, b: string) => Math.round((fromDayKey(b).getTime() - fromDayKey(a).getTime()) / 864e5);

const shiftKey = (k: string, n: number) => toDayKey(addDays(fromDayKey(k), n));

/**
 * Where today is relative to this year's Ramadan. Old: rmInfo
 * In test mode Ramadan is moved around today so the user can see every phase.
 */
export function computeRamadanInfo(c: RamadanConfig, now: Date): RamadanInfo | null {
  const tk = toDayKey(now);
  let y: number | 'T', start: string, len: number;
  if (c.test) {
    const T = c.test;
    if (T === 'pre') start = toDayKey(addDays(now, 12));
    else if (T === 'post') start = toDayKey(addDays(now, -35));
    else start = toDayKey(addDays(now, -(parseInt(T) - 1)));
    y = 'T';
    len = 30;
  } else {
    const h = hijriParts(now);
    if (!h) return null;
    // From Ramadan on, look back for its first day; before it, look ahead.
    const year = h.y, back = h.m >= 9;
    let st: Date | null = null;
    for (let i = 0; i < 400; i++) {
      const d = addDays(now, back ? -i : i), p = hijriParts(d)!;
      if (p.y === year && p.m === 9 && p.d === 1) { st = d; break; }
    }
    if (!st) return null;
    len = 0;
    while (len < 31 && hijriParts(addDays(st, len))!.m === 9) len++;
    st = addDays(st, c.adj || 0);
    if (c.len && c.y === year) len = c.len;
    y = year;
    start = toDayKey(st);
  }
  const dn = daysBetween(start, tk) + 1;
  const eid = shiftKey(start, len);
  const since = daysBetween(eid, tk);
  const dayN = dn >= 1 && dn <= len ? dn : 0;
  const toStart = daysBetween(tk, start);
  const shw = since >= 0 && since < 29 ? since + 1 : 0;
  const phase = dayN ? 'ram' : toStart > 0 && toStart <= 35 ? 'pre' : shw ? 'post' : 'off';
  return { y, start, len, test: c.test, end: shiftKey(start, len - 1), eid, dayN, toStart, shw, phase };
}

/** Ramadan day number of a day key (0 when outside). Old: rmDN */
export function ramadanDayNumber(R: RamadanInfo, k: string): number {
  const n = daysBetween(R.start, k) + 1;
  return n >= 1 && n <= R.len ? n : 0;
}

/** All day keys of the month. Old: rmDays */
export function ramadanDays(R: RamadanInfo): string[] {
  return Array.from({ length: R.len }, (_, i) => shiftKey(R.start, i));
}

/** Night n is the evening of day n-1, so it is saved under that day's key. Old: rmEve */
export const nightEveKey = (R: RamadanInfo, n: number) => shiftKey(R.start, n - 2);

/** Days until next Ramadan (for the header pill). Old: rmToGo (without its cache) */
export function daysToNextRamadan(R: RamadanInfo | null, c: RamadanConfig, now: Date): number {
  if (!R) return 0;
  if (R.toStart > 0) return R.toStart;
  if (R.test) return 0;
  for (let i = 1; i < 400; i++) {
    const p = hijriParts(addDays(now, i));
    if (p && p.m === 9 && p.d === 1) return i + (c.adj || 0);
  }
  return 0;
}

/**
 * Stats periods: which days a period covers, its label, the period before it
 * and the chart buckets. Pure functions (old 09-stats.js + top of 13-stats-v2.js).
 */
import { addDays, formatMonth, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';

export type Period = 'day' | 'week' | 'month' | 'hijri' | 'year' | 'custom';
/** Compare with the period before ('prev') or the same period last year ('year'). Old: stCmp */
export type CompareMode = 'prev' | 'year';

/** Old: SPN (in tab order) */
export const PERIOD_NAMES: Array<[Period, string]> = [
  ['day', 'يوم'], ['week', 'أسبوع'], ['month', 'شهر'], ['hijri', 'شهر هجري'], ['year', 'سنة'], ['custom', 'فترة'],
];
/** Old: SAME */
const SAME: Record<Period, string> = {
  day: 'زي اليوم اللي قبله', week: 'زي الأسبوع اللي فات', month: 'زي الشهر اللي فات', year: 'زي السنة اللي فاتت',
  hijri: 'زي الشهر الهجري اللي فات', custom: 'زي الفترة اللي قبلها',
};
/** Old: SPREV */
export const PREV_TEXT: Record<Period, string> = {
  day: 'عن اليوم اللي قبله', week: 'عن الأسبوع اللي فات', month: 'عن الشهر اللي فات', year: 'عن السنة اللي فاتت',
  hijri: 'عن الشهر الهجري اللي فات', custom: 'عن الفترة اللي قبلها',
};

/** Old: HM */
export const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];

/** The two date fields of the "فترة" period (day keys, null = default). Old: stF / stT */
export interface CustomRange {
  from: string | null;
  to: string | null;
}

/** Old: fD. "١٧ ديسمبر" */
export const shortDate = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
/** Old: wd. Short weekday name. */
const shortWeekday = (d: Date) => d.toLocaleDateString('ar-EG', { weekday: 'short' });
/** A year without the thousands separator: "٢٠٢٦". */
export const arYear = (y: number) => arNum(y).replace(/٬/g, '');

let hijriNumbers: Intl.DateTimeFormat | null = null;
try {
  hijriNumbers = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
} catch {
  hijriNumbers = null;
}
/** Old: hp. Hijri {y, m, d} of a date, null if the browser has no Hijri calendar. */
export function hijriOf(d: Date): { y: number; m: number; d: number } | null {
  if (!hijriNumbers) return null;
  const o: Record<string, number> = {};
  hijriNumbers.formatToParts(d).forEach((x) => {
    if (x.type === 'day' || x.type === 'month' || x.type === 'year') o[x.type[0]] = parseInt(x.value);
  });
  return o['y'] ? { y: o['y'], m: o['m'], d: o['d'] } : null;
}

/** Old: hRange. First and last day of the Hijri month of `a`. */
export function hijriMonthRange(a: Date): [Date, Date] {
  const h = hijriOf(a);
  if (!h) return [new Date(a.getFullYear(), a.getMonth(), 1), new Date(a.getFullYear(), a.getMonth() + 1, 0)];
  let s = new Date(a.getFullYear(), a.getMonth(), a.getDate()), e = new Date(s);
  for (let i = 0; i < 31; i++) { const p = hijriOf(addDays(s, -1)); if (!p || p.m !== h.m) break; s = addDays(s, -1); }
  for (let i = 0; i < 31; i++) { const p = hijriOf(addDays(e, 1)); if (!p || p.m !== h.m) break; e = addDays(e, 1); }
  return [s, e];
}

/** Old: rng(p, a). First and last day of the period that contains `a`. */
export function periodRange(p: Period, a: Date, custom: CustomRange): [Date, Date] {
  const y = a.getFullYear(), m = a.getMonth();
  if (p === 'day') { const d = new Date(y, m, a.getDate()); return [d, d]; }
  if (p === 'week') { const s0 = addDays(new Date(y, m, a.getDate()), -((a.getDay() + 1) % 7)); return [s0, addDays(s0, 6)]; }
  if (p === 'month') return [new Date(y, m, 1), new Date(y, m + 1, 0)];
  if (p === 'hijri') return hijriMonthRange(a);
  if (p === 'custom') {
    const t = custom.to ? fromDayKey(custom.to) : new Date(), f = custom.from ? fromDayKey(custom.from) : addDays(t, -29);
    return f <= t ? [f, t] : [t, f];
  }
  return [new Date(y, 0, 1), new Date(y, 11, 31)];
}

/** Old: shiftP. A date inside the period n periods away. */
export function shiftPeriod(p: Period, a: Date, n: number): Date {
  const y = a.getFullYear(), m = a.getMonth();
  if (p === 'custom') return a;
  if (p === 'hijri') {
    let d = a;
    for (let i = 0; i < Math.abs(n); i++) { const [f, t] = hijriMonthRange(d); d = n < 0 ? addDays(f, -1) : addDays(t, 1); }
    return d;
  }
  return p === 'day' ? addDays(a, n) : p === 'week' ? addDays(a, 7 * n) : p === 'month' ? new Date(y, m + n, 1) : new Date(y + n, 0, 1);
}

/** Old: rLabel */
export function periodLabel(p: Period, a: Date, custom: CustomRange): string {
  const [f, t] = periodRange(p, a, custom);
  if (p === 'day') return f.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  if (p === 'week') return `من ${shortDate(f)} لـ ${shortDate(t)}`;
  if (p === 'month') return formatMonth(f);
  if (p === 'hijri') { const h = hijriOf(f); return h ? `${HIJRI_MONTHS[h.m - 1]} ${arYear(h.y)} هـ` : formatMonth(f); }
  if (p === 'custom')
    return `من ${shortDate(f)}${f.getFullYear() !== t.getFullYear() ? ' ' + arYear(f.getFullYear()) : ''} لـ ${shortDate(t)} ${arYear(t.getFullYear())}`;
  return arYear(f.getFullYear());
}

/** Old: rDays. Every day from f to t. */
export function rangeDays(f: Date, t: Date): Date[] {
  const out: Date[] = [];
  for (let d = new Date(f); toDayKey(d) <= toDayKey(t); d = addDays(d, 1)) out.push(new Date(d));
  return out;
}

/** Old: stPT. "عن الشهر اللي فات" or "عن نفس الفترة السنة اللي فاتت". */
export const compareText = (p: Period, cmp: CompareMode) =>
  cmp === 'year' && p !== 'year' ? 'عن نفس الفترة السنة اللي فاتت' : PREV_TEXT[p];
/** Old: stSame */
export const sameText = (p: Period, cmp: CompareMode) =>
  cmp === 'year' && p !== 'year' ? 'زي نفس الفترة السنة اللي فاتت' : SAME[p];

/** Old: stPrev. The period to compare with. */
export function previousRange(p: Period, cmp: CompareMode, anchor: Date, custom: CustomRange, f: Date, t: Date): [Date, Date] {
  const n = Math.round((t.getTime() - f.getTime()) / 864e5);
  if (cmp === 'year' && p !== 'year') {
    if (p === 'hijri') return hijriMonthRange(shiftPeriod('hijri', f, -12));
    return [new Date(f.getFullYear() - 1, f.getMonth(), f.getDate()), new Date(t.getFullYear() - 1, t.getMonth(), t.getDate())];
  }
  if (p === 'custom') { const e = addDays(f, -1); return [addDays(e, -n), e]; }
  return periodRange(p, shiftPeriod(p, anchor, -1), custom);
}

/** One bar of the period chart: a day, or a month on long periods. */
export interface Bucket {
  ks: string[];
  lab: string;
  tip: string;
  cur: boolean;
  show: boolean;
  /** true = a month bar */
  m?: boolean;
}

/** Old: stBuckets */
export function periodBuckets(p: Period, f: Date, t: Date): Bucket[] {
  const n = Math.round((t.getTime() - f.getTime()) / 864e5) + 1, tk = toDayKey(new Date());
  if (p === 'year' || n > 92) {
    const out: Bucket[] = [];
    let d = new Date(f.getFullYear(), f.getMonth(), 1);
    while (d <= t) {
      const e = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      out.push({
        ks: rangeDays(d < f ? f : d, e > t ? t : e).map(toDayKey),
        lab: d.toLocaleDateString('ar-EG', { month: 'short' }),
        tip: formatMonth(d),
        cur: toDayKey(d).slice(0, 7) === tk.slice(0, 7),
        show: true,
        m: true,
      });
      d = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    }
    return out;
  }
  return rangeDays(f, t).map((d) => {
    const k = toDayKey(d), h = p === 'hijri' ? hijriOf(d) : null;
    return {
      ks: [k],
      lab: p === 'week' ? shortWeekday(d) : h ? arNum(h.d) : arNum(d.getDate()),
      tip: shortDate(d) + (h ? ' · ' + arNum(h.d) + ' ' + HIJRI_MONTHS[h.m - 1] : ''),
      cur: k === tk,
      show: p === 'week' || n <= 10 || (h ? h.d : d.getDate()) % 5 === 1,
    };
  });
}

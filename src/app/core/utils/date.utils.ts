/**
 * Date helpers. A "day key" is "2026-12-17": every day's data is saved under it.
 * Old-app names are given in brackets so ported code is easy to match.
 */

export const pad = (n: number) => String(n).padStart(2, '0');

/** Date -> "2026-12-17" [key] */
export const toDayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Date -> "2026-12" [mkey] */
export const toMonthKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;

/** "2026-12-17" -> Date at local midnight [parse] */
export function fromDayKey(k: string): Date {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d || 1);
}

/** [add] */
export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export const todayKey = () => toDayKey(new Date());

/** [isFut] */
export const isFuture = (d: Date) => toDayKey(d) > todayKey();

/** All days of the month that contains `m` [monthDays] */
export function daysOfMonth(m: Date): Date[] {
  const y = m.getFullYear(), mo = m.getMonth(), n = new Date(y, mo + 1, 0).getDate();
  return Array.from({ length: n }, (_, i) => new Date(y, mo, i + 1));
}

/** Saturday-to-Friday week of `a` [rng('week', a)] */
export function weekRange(a: Date): [Date, Date] {
  const s0 = addDays(new Date(a.getFullYear(), a.getMonth(), a.getDate()), -((a.getDay() + 1) % 7));
  return [s0, addDays(s0, 6)];
}

/** [rng('month', a)] */
export const monthRange = (a: Date): [Date, Date] =>
  [new Date(a.getFullYear(), a.getMonth(), 1), new Date(a.getFullYear(), a.getMonth() + 1, 0)];

/** [rng('year', a)] */
export const yearRange = (a: Date): [Date, Date] => [new Date(a.getFullYear(), 0, 1), new Date(a.getFullYear(), 11, 31)];

/** Day names by getDay() [WDN], and Saturday-first order [WDO]. */
export const WEEKDAY_NAMES = ['الحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
export const WEEKDAY_ORDER = [6, 0, 1, 2, 3, 4, 5];

/* ---------- Arabic formatting ---------- */

/** "الخميس، ١٧ ديسمبر" [fmtD] */
export const formatDay = (d: Date) => d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });

/** "ديسمبر ٢٠٢٦" [fmtM] */
export const formatMonth = (d: Date) => d.toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' });

/** "الخميس، ١٧ ديسمبر ٢٠٢٦" */
export const formatFullDay = (d: Date) =>
  d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

let hijriFormatter: Intl.DateTimeFormat | null = null;
try {
  hijriFormatter = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' });
} catch {
  hijriFormatter = null;
}
/** "٨ رجب ١٤٤٨ هـ" [hijF.format] */
export const formatHijri = (d: Date) => (hijriFormatter ? hijriFormatter.format(d) : '');

/** "14:30" -> "٢:٣٠ م" [fT] */
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
}

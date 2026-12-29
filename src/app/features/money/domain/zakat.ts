import { addDays, formatHijri, fromDayKey } from '../../../core/utils/date.utils';
import { HijriDate, ZakatAsset, ZakatRecord } from './money.models';
import { shortDay } from './money.rules';

/** Hijri month names [HM]. */
export const HIJRI_MONTHS = [
  'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
];

let hijriNumbers: Intl.DateTimeFormat | null = null;
try {
  hijriNumbers = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
} catch {
  hijriNumbers = null;
}

/** Date -> {y, m, d} in the Umm al-Qura calendar, or null if the browser can't [hp] */
export function toHijri(d: Date): HijriDate | null {
  if (!hijriNumbers) return null;
  const o: Partial<HijriDate> = {};
  hijriNumbers.formatToParts(d).forEach((x) => {
    if (x.type === 'day' || x.type === 'month' || x.type === 'year') o[x.type[0] as 'd' | 'm' | 'y'] = parseInt(x.value);
  });
  return o.y ? (o as HijriDate) : null;
}

/** Hijri -> Date: an estimate, then corrected by checking a few days around it [h2g] */
export function fromHijri(y: number, m: number, d: number): Date {
  const jd = d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + 1948439.5 - 1;
  const b = new Date(Math.round((jd - 2440587.5) * 864e5));
  const g = new Date(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate());
  // Day 30 may not exist in that month: then fall back to day 29 + 1.
  for (const dd of [d, d - 1])
    for (let i = -4; i <= 4; i++) {
      const h = toHijri(addDays(g, i));
      if (h && h.y === y && h.m === m && h.d === dd) return addDays(g, i + (d - dd));
    }
  return g;
}

/** "١٧ ديسمبر ٢٠٢٦" [fDY] */
export const dayWithYear = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });

/** Hijri date with a no-break space before هـ [hFmt] */
export const hijriText = (d: Date) => {
  const h = formatHijri(d);
  return h ? h.replace(/ هـ$/, ' هـ') : shortDay(d);
};

export interface ZakatResult {
  z: ZakatRecord;
  p21: number;
  p24: number;
  /** 85 g of 24k gold. */
  nisab: number;
  /** Wealth that zakat is due on. */
  w: number;
  due: number;
  /** When the zakat is due next. */
  next: Date | null;
  /** Hawl start (hijri). */
  hh: HijriDate | null;
  tr: number;
  own: number;
  /** Gold value. */
  gv: number;
  /** Everything owned. */
  net: number;
  as: ZakatAsset[];
}

/** The zakat calculator [zCalc] */
export function calculateZakat(z: ZakatRecord): ZakatResult {
  const p24 = z.p24 || (z.p21 * 24) / 21, p21 = z.p21 || (z.p24 * 21) / 24, nisab = 85 * p24, as = z.assets || [];
  const tr = as.filter((a) => a.use === 'trade').reduce((s, a) => s + +a.val, 0);
  const own = as.filter((a) => a.use !== 'trade').reduce((s, a) => s + +a.val, 0);
  const gv = z.gold * p21 + z.gold24 * p24;
  const w = z.cash + gv + z.recv + tr - z.debt;
  const due = p24 && w >= nisab ? w * 0.025 : 0;
  const net = z.cash + gv + z.recv + tr + own - z.debt;
  const hh = z.hawlH || (z.hawl ? toHijri(fromDayKey(z.hawl)) : null);
  const next = hh ? fromHijri(hh.y + 1, hh.m, hh.d) : null;
  return { z, p21, p24, nisab, w, due, next, hh, tr, own, gv, net, as };
}

/** The number fields of the zakat record, and the calculator inputs: [field, label]. */
export type ZakatNumberField = 'gold' | 'p21' | 'gold24' | 'p24' | 'cash' | 'recv' | 'debt';

export const ZAKAT_FIELDS: Array<[ZakatNumberField, string]> = [
  ['gold', 'دهب عيار ٢١ (جرام)'],
  ['p21', 'سعر جرام ٢١ النهارده'],
  ['gold24', 'دهب عيار ٢٤ (جرام)'],
  ['p24', 'سعر جرام ٢٤ النهارده'],
  ['cash', 'الكاش والفلوس في البنك'],
  ['recv', 'فلوس ليك عند الناس (مضمونة)'],
  ['debt', 'ديون عليك لازم تتدفع'],
];

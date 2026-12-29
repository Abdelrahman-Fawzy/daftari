/**
 * Prayer times (old: PCITY, PM, PTC, pTimes, pNext, fMin, inTxt).
 * Pure functions: no Angular, no storage.
 */
import { arNum } from '../../../core/utils/number.utils';

export type CalcMethodId = 'eg' | 'uq' | 'mwl';

/** Where the user lives. Field names match the saved "ptc" record. */
export interface PrayerLocation {
  city: string;
  lat: number;
  lng: number;
  meth: CalcMethodId;
}

/** Minutes after midnight. f الفجر · sr الشروق · z الظهر · a العصر · m المغرب · i العشاء */
export type PrayerTimes = Record<'f' | 'sr' | 'z' | 'a' | 'm' | 'i', number>;

export const CALC_METHODS: Record<CalcMethodId, { n: string; f: number; i?: number; im?: number }> = {
  eg: { n: 'الهيئة المصرية العامة للمساحة', f: 19.5, i: 17.5 },
  uq: { n: 'أم القرى', f: 18.5, im: 90 },
  mwl: { n: 'رابطة العالم الإسلامي', f: 18, i: 17 },
};

/** [name, latitude, longitude, method] (old: PCITY) */
export const CITIES: Array<[string, number, number, CalcMethodId]> = [
  ['القاهرة', 30.0444, 31.2357, 'eg'], ['الجيزة', 30.0131, 31.2089, 'eg'], ['الإسكندرية', 31.2001, 29.9187, 'eg'],
  ['المنصورة', 31.0409, 31.3785, 'eg'], ['طنطا', 30.7865, 31.0004, 'eg'], ['الزقازيق', 30.5877, 31.502, 'eg'],
  ['بنها', 30.4659, 31.1848, 'eg'], ['الإسماعيلية', 30.5965, 32.2715, 'eg'], ['بورسعيد', 31.2653, 32.3019, 'eg'],
  ['السويس', 29.9668, 32.5498, 'eg'], ['الفيوم', 29.3084, 30.8428, 'eg'], ['بني سويف', 29.0661, 31.0994, 'eg'],
  ['المنيا', 28.1099, 30.7503, 'eg'], ['أسيوط', 27.1809, 31.1837, 'eg'], ['سوهاج', 26.5591, 31.6957, 'eg'],
  ['قنا', 26.1551, 32.716, 'eg'], ['الأقصر', 25.6872, 32.6396, 'eg'], ['أسوان', 24.0889, 32.8998, 'eg'],
  ['الغردقة', 27.2579, 33.8116, 'eg'], ['شرم الشيخ', 27.9158, 34.33, 'eg'], ['الرياض', 24.7136, 46.6753, 'uq'],
  ['جدة', 21.4858, 39.1925, 'uq'], ['مكة', 21.3891, 39.8579, 'uq'], ['المدينة', 24.5247, 39.5692, 'uq'],
  ['الدمام', 26.4207, 50.0888, 'uq'], ['الكويت', 29.3759, 47.9774, 'mwl'], ['دبي', 25.2048, 55.2708, 'uq'],
  ['الدوحة', 25.2854, 51.531, 'uq'],
];

export const DEFAULT_LOCATION: PrayerLocation = { city: 'السويس', lat: 29.9668, lng: 32.5498, meth: 'eg' };

const RAD = Math.PI / 180;
const mod = (a: number, b: number) => ((a % b) + b) % b;

/** The old pTimes(dt): same formulas, same results. */
export function calcPrayerTimes(dt: Date, c: PrayerLocation): PrayerTimes {
  const m = CALC_METHODS[c.meth] ?? CALC_METHODS.eg;
  let Y = dt.getFullYear(), Mo = dt.getMonth() + 1;
  const da = dt.getDate();
  if (Mo <= 2) { Y--; Mo += 12; }
  const A = Math.floor(Y / 100), B = 2 - A + Math.floor(A / 4);
  const jd = Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (Mo + 1)) + da + B - 1524.5 - c.lng / (15 * 24);
  const D = jd - 2451545;
  const g = mod(357.529 + 0.98560028 * D, 360) * RAD;
  const q = mod(280.459 + 0.98564736 * D, 360);
  const L = mod(q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g), 360) * RAD;
  const e = (23.439 - 0.00000036 * D) * RAD;
  const RA = mod(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / RAD / 15, 24);
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  let eq = q / 15 - RA;
  if (eq > 12) eq -= 24;
  if (eq < -12) eq += 24;
  const tz = -new Date(dt.getFullYear(), dt.getMonth(), da, 12).getTimezoneOffset() / 60;
  const lat = c.lat * RAD;
  const dh = 12 + tz - c.lng / 15 - eq;
  const T = (a: number) => Math.acos((-Math.sin(a * RAD) - Math.sin(dec) * Math.sin(lat)) / (Math.cos(dec) * Math.cos(lat))) / RAD / 15;
  const asA = Math.atan(1 / (1 + Math.tan(Math.abs(lat - dec))));
  const asr = dh + Math.acos((Math.sin(asA) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec))) / RAD / 15;
  const mg = dh + T(0.833);
  const o: PrayerTimes = { f: dh - T(m.f), sr: dh - T(0.833), z: dh + 2 / 60, a: asr, m: mg, i: m.im ? mg + m.im / 60 : dh + T(m.i!) };
  for (const k of Object.keys(o) as Array<keyof PrayerTimes>) o[k] = Math.round(o[k] * 60);
  return o;
}

/** Minutes after midnight on `dt` -> "٥:٠٦ ص" (old fMin). */
export const formatClock = (mn: number, dt: Date) =>
  new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 0, mn).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });

export const TIMES_ROW: Array<[keyof PrayerTimes, string]> = [
  ['f', 'الفجر'], ['sr', 'الشروق'], ['z', 'الظهر'], ['a', 'العصر'], ['m', 'المغرب'], ['i', 'العشاء'],
];

export interface NextPrayer { p: keyof PrayerTimes; nm: string; in: number; at: number; }

/** The old pNext(). */
export function nextPrayer(now: Date, c: PrayerLocation): NextPrayer {
  const t = calcPrayerTimes(now, c);
  const n = now.getHours() * 60 + now.getMinutes();
  for (const [p, nm] of TIMES_ROW) if (t[p] > n) return { p, nm, in: t[p] - n, at: t[p] };
  const t2 = calcPrayerTimes(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), c);
  return { p: 'f', nm: 'الفجر', in: t2.f + 1440 - n, at: t2.f };
}

/** 95 -> "١:٣٥ ساعة", 20 -> "٢٠ دقيقة" (old inTxt). */
export const inText = (m: number) =>
  m >= 60
    ? `${arNum(Math.floor(m / 60))}:${String(m % 60).padStart(2, '0').replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d])} ساعة`
    : `${arNum(m)} دقيقة`;

/**
 * Prayer rules: the five prayers, their sunnah, nafl, prayer quality and streak rules.
 * Pure functions, no Angular, no storage (old 02-helpers.js top + 04-prayer-extras.js).
 */
import { arNum } from '../../../core/utils/number.utils';

export type PrayerId = 'f' | 'z' | 'a' | 'm' | 'i';
/** Prayer timing: أول الوقت / في وقتها / آخر الوقت / قضاء */
export type PrayerTiming = 'early' | 'on' | 'late' | 'qada';

/**
 * The prayer fields of a day record ("d-2026-12-17"). Same field names as the old app:
 *  p prayed · m in the mosque · s sunnah · n nafl · nr nafl rakahs
 *  tm timing · az azkar · tk takbeer · kh khushu (0-3) · jm jumuah items · qd qada done today
 */
export interface PrayerDay {
  p: Record<string, boolean>;
  m?: Record<string, boolean>;
  s?: Record<string, boolean>;
  n?: Record<string, boolean>;
  nr?: Record<string, number>;
  tm?: Record<string, PrayerTiming>;
  az?: Record<string, boolean>;
  tk?: Record<string, boolean>;
  kh?: Record<string, number>;
  jm?: Record<string, boolean>;
  qd?: Record<string, number>;
}

/** Old: P */
export const PRAYERS: Array<[PrayerId, string]> = [['f', 'الفجر'], ['z', 'الظهر'], ['a', 'العصر'], ['m', 'المغرب'], ['i', 'العشاء']];

/** Sunnah rawatib per prayer: [id, before/after, rakahs] (old: SN) */
export const SUNNAH: Record<PrayerId, Array<[string, string, number]>> = {
  f: [['fb', 'قبلية', 2]],
  z: [['zb', 'قبلية', 4], ['za', 'بعدية', 2]],
  a: [],
  m: [['ma', 'بعدية', 2]],
  i: [['ia', 'بعدية', 2]],
};

/** Old: rk. 2 -> "ركعتين", 4 -> "٤ ركعات" */
export const rakahText = (r: number) => (r === 2 ? 'ركعتين' : arNum(r) + ' ركعات');

/** All 12 rakahs of sunnah as a flat list (old: SNL) */
export const SUNNAH_LIST = PRAYERS.flatMap(([p, n]) => SUNNAH[p].map(([id, w, r]) => ({ id, r, name: w + ' ' + n })));

/* ---------- nafl ---------- */

export interface NaflDef { id: string; name: string; }

/** Old: NDEF (used while the user has not changed the list) */
export const DEFAULT_NAFL: NaflDef[] = [{ id: 'w', name: 'الوتر' }, { id: 'q', name: 'قيام الليل' }];

/** Old: NSUG */
export const NAFL_SUGGESTIONS = ['الوتر', 'قيام الليل', 'صلاة الضحى', 'صلاة التوبة'];

/** Id for a new nafl. Same hash as the old addNafl, so re-adding a name finds its old marks. */
export function naflId(name: string): string {
  const d = DEFAULT_NAFL.find((x) => x.name === name);
  if (d) return d.id;
  return 'n' + [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
}

/** Next rakah count after + or −: witr goes 1, 3, 5... and qiyam 2, 4, 6...; other nafl one by one. */
export function stepRakahs(id: string, n: number, delta: 1 | -1): number {
  const odd = n % 2 === 1;
  if (id === 'w') return n <= 1 && delta < 0 ? 0 : n + delta * (odd ? 2 : 1);
  if (id === 'q') return Math.max(0, n + delta * (odd ? 1 : 2));
  return Math.max(0, n + delta);
}

/* ---------- reading a day ---------- */

export const isPrayed = (d: PrayerDay, p: string) => !!d.p?.[p];
/** Old: mosq. Only men record the mosque. */
export const inMosque = (d: PrayerDay, p: string, male: boolean) => male && !!(d.p?.[p] && d.m?.[p]);
/** Old: sun */
export const sunnahDone = (d: PrayerDay, id: string) => !!d.s?.[id];
/** Old: sunR. Sunnah rakahs prayed that day (of 12). */
export const sunnahRakahs = (d: PrayerDay) => SUNNAH_LIST.reduce((t, x) => t + (sunnahDone(d, x.id) ? x.r : 0), 0);
/** Old: nt */
export const naflDone = (d: PrayerDay, id: string) => !!d.n?.[id];
export const prayedCount = (d: PrayerDay) => PRAYERS.filter(([p]) => isPrayed(d, p)).length;
export const mosqueCount = (d: PrayerDay, male: boolean) => PRAYERS.filter(([p]) => inMosque(d, p, male)).length;

/* ---------- changing a day (the argument is a copy that will be saved) ---------- */

/** Old: dd(k) also made sure these objects exist. */
export function withPrayerMaps(x: PrayerDay): PrayerDay & Required<Pick<PrayerDay, 'm' | 's' | 'n'>> {
  x.p ??= {};
  x.m = { ...(x.m ?? {}) };
  x.s = { ...(x.s ?? {}) };
  x.n = { ...(x.n ?? {}) };
  return x as PrayerDay & Required<Pick<PrayerDay, 'm' | 's' | 'n'>>;
}

/** Old: pUpd made sure the quality objects exist. */
export function withQualityMaps(x: PrayerDay): Required<PrayerDay> {
  const y = withPrayerMaps(x);
  y.tm = { ...(y.tm ?? {}) };
  y.az = { ...(y.az ?? {}) };
  y.tk = { ...(y.tk ?? {}) };
  y.kh = { ...(y.kh ?? {}) };
  y.jm = { ...(y.jm ?? {}) };
  y.qd = { ...(y.qd ?? {}) };
  y.nr = { ...(y.nr ?? {}) };
  return y as Required<PrayerDay>;
}

/** Old: toggleP. Un-praying also clears "in the mosque". */
export function togglePrayer(d: PrayerDay, p: string): void {
  const x = withPrayerMaps(d);
  if (x.p[p]) { x.p[p] = false; x.m[p] = false; } else x.p[p] = true;
}

/** Old: toggleM. Marking the mosque also marks the prayer. */
export function toggleMosque(d: PrayerDay, p: string, male: boolean): void {
  const x = withPrayerMaps(d);
  x.m[p] = !inMosque(x, p, male);
  if (x.m[p]) x.p[p] = true;
}

/** Old: cycleP. Month grid: not prayed → at home → in the mosque → not prayed. */
export function cyclePrayer(d: PrayerDay, p: string): void {
  const x = withPrayerMaps(d);
  if (!x.p[p]) { x.p[p] = true; x.m[p] = false; }
  else if (!x.m[p]) x.m[p] = true;
  else { x.p[p] = false; x.m[p] = false; }
}

/** Old: toggleS */
export function toggleSunnah(d: PrayerDay, id: string): void {
  const x = withPrayerMaps(d);
  x.s[id] = !x.s[id];
}

/** Old: toggleN */
export function toggleNafl(d: PrayerDay, id: string): void {
  const x = withPrayerMaps(d);
  x.n[id] = !x.n[id];
  // Its rakahs go with it, or the qiyam section would still count the night.
  if (!x.n[id] && x.nr?.[id]) x.nr = { ...x.nr, [id]: 0 };
}

/* ---------- quality ---------- */

/** Old: TML */
export const TIMING_LABELS: Record<PrayerTiming, string> = { early: 'أول الوقت', on: 'في وقتها', late: 'آخر الوقت', qada: 'قضاء' };
/** Old: TMO. The order of taps on the timing button ('' = not set). */
export const TIMING_ORDER: Array<PrayerTiming | ''> = ['', 'early', 'on', 'late', 'qada'];

export function nextTiming(t: PrayerTiming | '' | undefined): PrayerTiming | '' {
  const i = TIMING_ORDER.indexOf(t || '');
  return TIMING_ORDER[(i + 1) % TIMING_ORDER.length];
}

/** Old: PNX. The time that ends each prayer's time. */
const ENDS: Record<PrayerId, 'sr' | 'a' | 'm' | 'i' | 'f'> = { f: 'sr', z: 'a', a: 'm', m: 'i', i: 'f' };

/**
 * Old: pAuto. When a prayer is ticked today, guess its timing from the clock:
 * first 30 minutes = early, last 30 minutes = late, otherwise on time; '' outside its time.
 * `t` = today's times in minutes, `n` = minutes after midnight now.
 */
export function autoTiming(p: PrayerId, t: Record<string, number>, n: number): PrayerTiming | '' {
  const st = t[p], en = p === 'i' ? t['f'] + 1440 : t[ENDS[p]], x = p === 'i' && n < t['f'] ? n + 1440 : n;
  if (x < st || x > en) return '';
  if (x - st <= 30) return 'early';
  if (en - x > 30) return 'on';
  return 'late';
}

/* ---------- jumuah ---------- */

/** Old: JMI */
export const JUMUAH_ITEMS: Array<[string, string]> = [['gh', 'الغسل'], ['bk', 'التبكير للمسجد'], ['kf', 'سورة الكهف'], ['sl', 'الصلاة على النبي ﷺ'], ['du', 'الدعاء آخر ساعة يوم الجمعة']];

/** Old: JMIx. Women do not get "الغسل" and "التبكير للمسجد". */
export const jumuahItemsFor = (male: boolean) => (male ? JUMUAH_ITEMS : JUMUAH_ITEMS.filter(([id]) => id !== 'bk' && id !== 'gh'));

/* ---------- streaks ---------- */

export type StreakId = 'fajr' | 'all' | 'mosq' | 'fm';
export type DayTest = (d: PrayerDay) => boolean;

/** Old: PSF. [test, name] for each kind of streak. */
export function streakRules(male: boolean): Record<StreakId, [DayTest, string]> {
  return {
    fajr: [(d) => !!(d.p && d.p['f'] && d.tm?.['f'] !== 'qada'), 'الفجر في وقته'],
    all: [(d) => PRAYERS.every(([p]) => isPrayed(d, p)), 'الخمسة كاملين'],
    mosq: [(d) => PRAYERS.every(([p]) => inMosque(d, p, male)), 'الخمسة في المسجد'],
    fm: [(d) => inMosque(d, 'f', male), 'الفجر في المسجد'],
  };
}

/**
 * قيام الليل: rules and texts. Pure functions, no Angular, no storage.
 * Saved data (inside the day record "d-<night key>"):
 *   ql.a  verses prayed that night
 *   nr.q  rakaat of qiyam
 *   n.q   "I prayed qiyam" flag,  n.w  witr done
 */
import { arNum } from '../../../core/utils/number.utils';
import { SURAH_AYAT, SURAH_NAMES } from '../../../shared/data/quran.data';

/** Level names and the verses needed for each (index = level). Old: QLV */
export const LEVELS: Array<[string, number]> = [
  ['قمت الليل', 0],
  ['من غير الغافلين', 10],
  ['من القانتين', 100],
  ['من المقنطرين', 1000],
];

/** Quick chips "what I read" -> verses. Old: QLCH */
export const READ_CHIPS: Array<[string, number]> = [
  ['جزء عم', 564], ['جزء تبارك', 431], ['الملك', 30], ['السجدة', 30], ['يس', 83], ['الواقعة', 96],
  ['الكهف', 110], ['الأعلى', 19], ['الغاشية', 26], ['الكافرون', 6], ['الإخلاص', 4], ['الفلق والناس', 11],
];

/** Target chips of the planner «عايز تقوم بكام آية؟». */
export const PLAN_CHIPS: Array<[number, string]> = [[10, 'غير غافل'], [100, 'قانت'], [1000, 'مقنطر']];

/** Old: QLH (levels hadith) and QLN (last third hadith): [text, source]. */
export const LEVELS_HADITH = ['«من قام بعشر آيات لم يُكتب من الغافلين، ومن قام بمائة آية كُتب من القانتين، ومن قام بألف آية كُتب من المقنطرين»', 'أبو داود (١٣٩٨)، وصححه الألباني'];
export const DESCENT_HADITH = ['«ينزل ربنا تبارك وتعالى كل ليلة إلى السماء الدنيا حين يبقى ثلث الليل الآخر، يقول: من يدعوني فأستجيب له، من يسألني فأعطيه، من يستغفرني فأغفر له»', 'البخاري (١١٤٥) ومسلم (٧٥٨)'];

/** What one night looks like. Old: the object returned by qlGet */
export interface QiyamNight {
  /** verses */ a: number;
  /** rakaat */ r: number;
  /** witr */ w: boolean;
  /** prayed qiyam at all */ p: boolean;
  /** level 0..3 (index in LEVELS) */ lv: number;
}

/** Old: qlLv */
export const levelOf = (a: number) => (a >= 1000 ? 3 : a >= 100 ? 2 : a >= 10 ? 1 : 0);

/** Read a night from a day record. Old: qlGet */
export function nightFromRecord(d: any): QiyamNight {
  const a = (d.ql || {}).a || 0, r = (d.nr || {}).q || 0, w = !!(d.n || {}).w;
  return { a, r, w, p: !!(d.n || {}).q || a > 0 || r > 0, lv: levelOf(a) };
}

/* ---------- small text helpers ---------- */

/** 5 -> "٥ آيات", 12 -> "١٢ آية". Old: ayN */
export const ayatText = (n: number) => arNum(n) + (n >= 3 && n <= 10 ? ' آيات' : ' آية');

/** Old: qlDw */
export const daysText = (n: number) => (n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? arNum(n) + ' أيام' : arNum(n) + ' يوم');

/** "١٧ ديسمبر". Old: fD */
export const shortDay = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });

/** Days from key a to key b. Old: qlDays */
export function daysBetween(a: string, b: string): number {
  const p = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };
  return Math.round((p(b) - p(a)) / 864e5);
}

/** Arabic or Latin digits -> int (NaN when no number). Same as the old inline parsers. */
export const toInt = (v: unknown) => parseInt(String(v).replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))));

/* ---------- the card texts ---------- */

/** Title line under the night name. */
export const headText = (g: QiyamNight) =>
  g.lv ? `اتكتبت ${LEVELS[g.lv][0]} إن شاء الله` : g.p ? 'قمت الليل، بارك الله فيك' : 'لسه ما سجّلتش قيام';

/** What is missing for the next level. */
export const nextLevelText = (g: QiyamNight) =>
  g.lv < 3 ? `ناقصك ${arNum(LEVELS[g.lv + 1][1] - g.a)} آية وتتكتب ${LEVELS[g.lv + 1][0]}` : 'ما شاء الله، أعلى درجة في الحديث';

/** Meter fill: log scale, 10 / 100 / 1000 at thirds. Old: qlMeter */
export const meterWidth = (a: number) => (a <= 0 ? 0 : Math.min(100, (Math.log10(Math.max(1, a)) / 3) * 100)).toFixed(1) + '%';

/* ---------- runs (consecutive nights) ---------- */

export interface QiyamRun { last: string | null; st: number; gap: number | null; }

/** Current run and last night prayed, counting back from today. Old: qlRun */
export function currentRun(prayed: (k: string) => boolean, dayKeyAgo: (i: number) => string): QiyamRun {
  const tk = dayKeyAgo(0);
  let last: string | null = null, st = 0, run = true;
  for (let i = 0; i < 500; i++) {
    const k = dayKeyAgo(i), p = prayed(k);
    if (p && !last) last = k;
    if (run) { if (p) st++; else if (i > 0) run = false; }
    if (last && !run) break;
  }
  return { last, st, gap: last ? daysBetween(last, tk) : null };
}

/** Encouragement line under the calculator. */
export function runText(R: QiyamRun): string {
  if (R.last == null) return 'ابدأ الليلة ولو بعشر آيات، تتكتب من غير الغافلين.';
  if (R.gap! <= 1) {
    if (R.st > 1) return `سلسلة قيام: ${R.st === 2 ? 'ليلتين' : R.st <= 10 ? arNum(R.st) + ' ليالي' : arNum(R.st) + ' ليلة'} ورا بعض`;
    return R.gap === 0 ? 'بداية حلوة، كمّل بكرة كمان' : 'قمت امبارح، كمّل الليلة';
  }
  return `آخر قيام ليك كان من ${daysText(R.gap!)}. ارجع الليلة ولو بعشر آيات.`;
}

/* ---------- calculators ---------- */

/** Verses from (surah s1, ayah a1) to (surah s2, ayah a2), or null when the end is before the start. Old: the qladd action */
export function countRange(s1: number, a1In: number, s2: number, a2In: number): number | null {
  let a1 = a1In || 1, a2 = a2In || SURAH_AYAT[s2];
  a1 = Math.min(Math.max(1, a1), SURAH_AYAT[s1]);
  a2 = Math.min(Math.max(1, a2), SURAH_AYAT[s2]);
  if (s2 < s1 || (s1 === s2 && a2 < a1)) return null;
  let n = s1 === s2 ? a2 - a1 + 1 : SURAH_AYAT[s1] - a1 + 1 + a2;
  for (let i = s1 + 1; i < s2; i++) n += SURAH_AYAT[i];
  return n;
}

export interface QiyamPlan { text: string; total: number; rakaat: number; perRakah: number; }

/**
 * "I want to pray N verses": where to read from and to.
 * start < 0 = automatic: the last surahs of the mushaf. Old: qlPlan
 */
export function planReading(N: number, start: number, rakaat: number): QiyamPlan {
  const rk = rakaat || 11;
  let text: string, tot = 0;
  if (start < 0) {
    let i = 113;
    while (i >= 0 && tot < N) { tot += SURAH_AYAT[i]; i--; }
    text = `صلّي من أول سورة ${SURAH_NAMES[i + 1]} لآخر المصحف`;
  } else {
    let e = start, a = 0;
    for (let i = start; i < 114; i++) {
      const need = N - tot;
      if (SURAH_AYAT[i] >= need) { e = i; a = need; tot = N; break; }
      tot += SURAH_AYAT[i]; e = i; a = SURAH_AYAT[i];
    }
    text = `صلّي من أول سورة ${SURAH_NAMES[start]} لحد ${a === SURAH_AYAT[e] ? 'آخر سورة ' + SURAH_NAMES[e] : 'سورة ' + SURAH_NAMES[e] + ' آية ' + arNum(a)}`
      + (tot < N ? ' (ده آخر المصحف)' : '');
  }
  return { text, total: tot, rakaat: rk, perRakah: Math.ceil(tot / rk) };
}

/** Times of the night from maghrib to next fajr (minutes, fajr is +1440). Old: qlTimes without formatting */
export function nightMinutes(maghrib: number, nextFajr: number) {
  const fj = nextFajr + 1440, L = fj - maghrib;
  const norm = (m: number) => ((Math.round(m) % 1440) + 1440) % 1440;
  return { mid: norm(maghrib + L / 2), third: norm(fj - L / 3), fajr: norm(fj) };
}

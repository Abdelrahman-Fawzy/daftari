/**
 * Page / surah / juz math and the Arabic wording used by the Quran section.
 * Pure functions, no Angular.
 */
import { fromDayKey } from '../../../core/utils/date.utils';
import { arNum, arNum1 } from '../../../core/utils/number.utils';
import {
  JUZ_START_PAGE, LINES_PER_PAGE, MUSHAF_PAGES, SURAH_END_PAGE, SURAH_NAMES, SURAH_START_PAGE,
} from '../../../shared/data/quran.data';
import { KhatmaSplit, SPLIT_NAMES } from './quran.models';

const QSP = SURAH_START_PAGE, QSE = SURAH_END_PAGE, QJP = JUZ_START_PAGE, QN = MUSHAF_PAGES;

/** First surah of each part of «فمي بشوق»: الفاتحة، المائدة، يونس، الإسراء، الشعراء، الصافات، ق (old QSAH). */
const SAHABA_PARTS = [0, 4, 9, 16, 25, 36, 49];

/** Names used to split a wird into five parts, one per prayer (old P). */
const PRAYER_NAMES = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'];

/* ---------- counting words ---------- */

/** Old qrLn */
export const linesText = (n: number) => (n === 1 ? 'سطر واحد' : n === 2 ? 'سطرين' : n <= 10 ? arNum(n) + ' سطور' : arNum(n) + ' سطر');
/** Old qrDN */
export const daysText = (n: number) => (n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? arNum(n) + ' أيام' : arNum(n) + ' يوم');
/** Old qrPgN */
export const pagesText = (n: number) => (n === 1 ? 'صفحة واحدة' : n === 2 ? 'صفحتين' : n <= 10 ? arNum(n) + ' صفحات' : arNum(n) + ' صفحة');

/** "١٧ ديسمبر" (old fD) */
export const shortDate = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
/** "١٧ ديسمبر ٢٠٢٦" (old fDY) */
export const shortDateYear = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
/** "الخميس، ١٧ ديسمبر" (old qrDayLbl) */
export const dayLabel = (d: Date) => d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });

/** A start day in words: "النهارده" / "بكره" / "الخميس، ٧ يناير" */
export const startLabel = (day: string, today: string) => {
  const n = daysBetween(today, day);
  return n === 0 ? 'النهارده' : n === 1 ? 'بكره' : dayLabel(fromDayKey(day));
};

/** "بكره" / "بعد ١٢ يوم" / "بعد ٣ شهر" (old qrAfter) */
export function afterText(d: number): string {
  d = Math.ceil(d);
  if (d <= 1) return 'بكره';
  if (d < 61) return `بعد ${arNum(d)} يوم`;
  const m = Math.round(d / 30.4);
  if (m < 24) return `بعد ${arNum(m)} شهر`;
  return `بعد ${arNum1(Math.round(d / 36.5) / 10)} سنة`;
}

/* ---------- pages, surahs, juz ---------- */

/** Juz of a page (old qrJ) */
export function juzOf(p: number): number {
  let j = 30;
  while (j > 1 && QJP[j - 1] > p) j--;
  return j;
}

/** [first, last] page of a juz (old qrJR) */
export const juzRange = (j: number): [number, number] => [QJP[j - 1], j < 30 ? QJP[j] - 1 : QN];

/** Pages a..b as a list. */
export function pageList(a: number, b: number): number[] {
  const L: number[] = [];
  for (let p = a; p <= b; p++) L.push(p);
  return L;
}

/** Surah indexes on a page (old qrSur) */
export function surahsOnPage(p: number): number[] {
  const o: number[] = [];
  for (let i = 0; i < 114; i++) {
    if (QSP[i] > p) break;
    if (QSE[i] >= p || QSP[i] === p) o.push(i);
  }
  return o;
}

/** The end of a surah (index i, pages a..b) that opens juz j. */
export interface SurahTail { i: number; j: number; a: number; b: number; }

/**
 * Marked juz that open with the end of a surah whose beginning is not marked: juz 25 opens with
 * the last page of فصلت. Someone who memorizes surah by surah usually does not know that part.
 */
export function surahTails(has: (p: number) => boolean): SurahTail[] {
  const out: SurahTail[] = [];
  for (let j = 2; j <= 30; j++) {
    const [a, end] = juzRange(j), i = QSP.filter((s) => s < a).length - 1, b = QSE[i];
    // Not cut by the juz, or the juz has nothing else in it (the middle of البقرة).
    if (b < a || b >= end || has(a - 1)) continue;
    if (pageList(a, b).every(has)) out.push({ i, j, a, b });
  }
  return out;
}

/** "آخر سورة فصلت (صفحة ٤٨٢)" */
export const surahTailText = (t: SurahTail) =>
  `آخر سورة ${SURAH_NAMES[t.i]} (${t.a === t.b ? 'صفحة ' + arNum(t.a) : 'من صفحة ' + arNum(t.a) + ' لـ ' + arNum(t.b)})`;

/** "البقرة، آل عمران" (old qrPN) */
export const pageSurahNames = (p: number) => surahsOnPage(p).map((i) => SURAH_NAMES[i]).join('، ');

/** "البقرة لـ النساء" (old qrRN) */
export function rangeSurahNames(a: number, b: number): string {
  const s = surahsOnPage(a)[0], e = surahsOnPage(b).slice(-1)[0];
  return s === e ? SURAH_NAMES[s] : `${SURAH_NAMES[s]} لـ ${SURAH_NAMES[e]}`;
}

/** "الجزء ٣" / "الأجزاء ٣–٤" (old qrJN) */
export function rangeJuzName(a: number, b: number): string {
  const x = juzOf(a), y = juzOf(b);
  return x === y ? `الجزء ${arNum(x)}` : `الأجزاء ${arNum(x)}–${arNum(y)}`;
}

/** "صفحة ٥ · البقرة" / "من صفحة ٥ لـ ٩ · البقرة" (old qrRangeTxt) */
export function rangeText(pages: number[]): string {
  if (!pages.length) return '';
  const a = Math.min(...pages), b = Math.max(...pages);
  return a === b ? `صفحة ${arNum(a)} · ${pageSurahNames(a)}` : `من صفحة ${arNum(a)} لـ ${arNum(b)} · ${rangeSurahNames(a, b)}`;
}

/** Days between two day keys (old qrDays) */
export const daysBetween = (a: string, b: string) => {
  const [y1, m1, d1] = a.split('-').map(Number), [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((new Date(y2, m2 - 1, d2).getTime() - new Date(y1, m1 - 1, d1).getTime()) / 864e5);
};

const orderCache: Record<string, number[]> = {};
/** All pages in memorization order: 'back' = from الناس up, 'fwd' = from الفاتحة down (old qrOrder) */
export function memorizationOrder(dir: string): number[] {
  if (orderCache[dir]) return orderCache[dir];
  const o: number[] = [], seen = new Set<number>(), idx = [...Array(114).keys()];
  if (dir !== 'fwd') idx.reverse();
  idx.forEach((i) => {
    for (let p = QSP[i]; p <= QSE[i]; p++) if (!seen.has(p)) { seen.add(p); o.push(p); }
  });
  return (orderCache[dir] = o);
}

/**
 * Splits the mushaf into N days: by «فمي بشوق» for 7 days, by juz when the days
 * divide 30, else equal pages (old qrDiv). Returns [firstPage, lastPage] per day.
 */
export function divideKhatma(N: number, m: string): Array<[number, number]> {
  N = Math.max(1, Math.min(120, N | 0));
  const a: Array<[number, number]> = [];
  if ((m === 'sahaba' || m === 'auto') && N === 7) {
    SAHABA_PARTS.forEach((s, i) => a.push([QSP[s], i < 6 ? QSP[SAHABA_PARTS[i + 1]] - 1 : QN]));
  } else if ((m === 'juz' || m === 'auto') && 30 % N === 0) {
    const g = 30 / N;
    for (let i = 0; i < N; i++) a.push([QJP[i * g], i < N - 1 ? QJP[(i + 1) * g] - 1 : QN]);
  } else {
    for (let i = 0; i < N; i++) a.push([1 + Math.round((i * QN) / N), Math.round(((i + 1) * QN) / N)]);
  }
  return a;
}

/** The split's name as shown (old qrKmName) */
export function splitName(N: number, m: KhatmaSplit): string {
  const x: KhatmaSplit = m === 'auto' ? (N === 7 ? 'sahaba' : 30 % N === 0 ? 'juz' : 'pages') : m;
  return x === 'sahaba' && N !== 7 ? 'صفحات متساوية' : x === 'juz' && 30 % N ? 'صفحات متساوية' : SPLIT_NAMES[x];
}

/** A page range split over the five prayers: [prayer, from, to] (old qrSplit) */
export function splitOverPrayers(a: number, b: number): Array<[string, number, number]> | null {
  const n = b - a + 1;
  if (n < 5) return null;
  return PRAYER_NAMES.map((nm, i) => [nm, a + Math.round((i * n) / 5), a + Math.round(((i + 1) * n) / 5) - 1]);
}

/** A page list split over the five prayers (old qrSplitL) */
export function splitListOverPrayers(L: number[]): Array<[string, string]> | null {
  if (L.length < 5) return null;
  return PRAYER_NAMES.map((nm, i) => {
    const part = L.slice(Math.round((i * L.length) / 5), Math.round(((i + 1) * L.length) / 5));
    const runs = pageRuns(part), all: Array<[number, number]> = [[part[0], part[part.length - 1]]];
    // Two places in the mushaf are written apart; many small gaps are just "from – to".
    return [nm, (runs.length <= 3 ? runs : all).map(([a, b]) => (a === b ? arNum(a) : arNum(a) + '–' + arNum(b))).join(' و')];
  });
}

/** Neighbouring pages joined: [1, 2, 3, 9] -> [[1, 3], [9, 9]] */
export function pageRuns(pages: number[]): Array<[number, number]> {
  const runs: Array<[number, number]> = [];
  for (const p of pages) {
    const last = runs[runs.length - 1];
    if (last && p === last[1] + 1) last[1] = p;
    else runs.push([p, p]);
  }
  return runs;
}

/** Form fields pa/pb (pages) and sa/sb (surah indexes) -> sorted page list (old qrRangePages) */
export function rangeFormPages(v: { pa?: unknown; pb?: unknown; sa?: unknown; sb?: unknown }): number[] {
  const n = (x: unknown) => parseInt(String(x || '').replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))));
  const L = new Set<number>();
  let a = n(v.pa), b = n(v.pb);
  if (a > 0 || b > 0) {
    a = a || b;
    b = b || a;
    if (a > b) [a, b] = [b, a];
    for (let p = Math.max(1, a); p <= Math.min(QN, b); p++) L.add(p);
  }
  let x = v.sa === '' || v.sa == null ? NaN : +String(v.sa), y = v.sb === '' || v.sb == null ? NaN : +String(v.sb);
  if (!isNaN(x) || !isNaN(y)) {
    if (isNaN(x)) x = y;
    if (isNaN(y)) y = x;
    if (x > y) [x, y] = [y, x];
    for (let p = QSP[x]; p <= QSE[y]; p++) L.add(p);
  }
  return [...L].sort((a, b) => a - b);
}

export { LINES_PER_PAGE as QL, MUSHAF_PAGES as QN };

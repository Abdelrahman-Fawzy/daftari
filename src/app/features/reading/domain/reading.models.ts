/**
 * Reading: models and pure rules (no Angular, no storage).
 *
 * Saved records (same as the old app):
 *   "rcfg"          ReadingConfig   targets
 *   "b-<uid>"       Book
 *   "r-2026-12-17"  { v: { [bookKey]: pages read that day } }
 */

export interface Quote {
  text: string;
  /** 0 = no page */
  page: number;
}

export type BookStatus = 'reading' | 'want' | 'done';

export interface Book {
  k: string;
  title: string;
  author?: string;
  pages?: number;
  cat?: string;
  status: BookStatus;
  /** Current page */
  cur?: number;
  /** Day keys, '' when not set */
  started?: string;
  finished?: string;
  /** 0..5 stars */
  rate?: number;
  q?: Quote[];
  /** Created at (ms), used for sorting */
  t?: number;
  /** Place in "عايز أقراه" (1 = first), only after the user ordered the list */
  ord?: number;
}

/** Pages read per book on one day. */
export type ReadingLog = Record<string, number>;

export interface ReadingConfig {
  /** Pages per day */
  daily: number;
  /** Books per year */
  year: number;
}

/** Old: RCATS */
export const READING_CATEGORIES = ['دين', 'سيرة وتاريخ', 'تطوير ذات', 'روايات', 'علوم', 'لغات', 'شغل', 'أخرى'];

export const DEFAULT_READING_CONFIG: ReadingConfig = { daily: 10, year: 12 };

/** "عايز أقراه" in the user's order; without one, as given (newest first). */
export const wantList = (books: Book[]) =>
  books.filter((b) => b.status === 'want').sort((a, b) => (a.ord ?? Infinity) === (b.ord ?? Infinity) ? 0 : (a.ord ?? Infinity) - (b.ord ?? Infinity));

/** Total pages in one day's log. Old: rDay (on a log) */
export const totalPages = (log: ReadingLog) => Object.values(log).reduce((a, b) => a + b, 0);

/** Percent of the book read (0..100). */
export const bookPercent = (b: Book) => (b.pages ? Math.min(100, Math.round(((b.cur || 0) / b.pages) * 100)) : 0);

/** Days from start to finish (both counted), or null. */
export function bookDays(b: Book): number | null {
  if (!b.started || !b.finished) return null;
  const ms = new Date(b.finished + 'T00:00').getTime() - new Date(b.started + 'T00:00').getTime();
  return Math.round(ms / 864e5) + 1;
}

/** "١٧ ديسمبر" [fD] */
export const formatShortDay = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });

/**
 * Average pages per day for a book over the last 14 days. Old: bookPace
 * @param pagesOn pages read of this book on the day `i` days ago
 */
export function bookPace(b: Book, pagesOn: (daysAgo: number) => number, now = new Date()): number {
  let sum = 0, lastDay = 0;
  for (let i = 0; i < 14; i++) {
    const v = pagesOn(i);
    sum += v;
    if (v) lastDay = i + 1;
  }
  if (!lastDay) return 0;
  const sinceStart = b.started ? Math.floor((now.getTime() - new Date(b.started + 'T00:00').getTime()) / 864e5) + 1 : 1;
  return sum / Math.max(lastDay, Math.min(14, sinceStart));
}

/** "هتخلصه حوالي ٢٠ ديسمبر" or ''. Old: bookEta */
export function bookEta(b: Book, pace: number, dailyTarget: number, now = new Date()): string {
  if (!b.pages) return '';
  const left = b.pages - (b.cur || 0);
  if (left <= 0) return '';
  const days = Math.ceil(left / (pace || dailyTarget));
  const dt = new Date(now);
  dt.setDate(dt.getDate() + days);
  return `هتخلصه حوالي ${formatShortDay(dt)}${pace ? '' : ' لو قريت هدفك اليومي'}`;
}

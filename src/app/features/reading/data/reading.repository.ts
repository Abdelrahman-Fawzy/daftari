import { Injectable, computed, inject } from '@angular/core';
import { StorageService } from '../../../core/storage/storage.service';
import { ToastService } from '../../../core/ui/toast.service';
import { addDays, toDayKey, todayKey } from '../../../core/utils/date.utils';
import { uid } from '../../../core/utils/number.utils';
import {
  Book, BookStatus, DEFAULT_READING_CONFIG, ReadingConfig, ReadingLog, bookEta, bookPace, totalPages, wantList,
} from '../domain/reading.models';

/** Reads and writes books ("b-"), daily page logs ("r-<day>") and targets ("rcfg"). */
@Injectable({ providedIn: 'root' })
export class ReadingRepository {
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);

  /** Old: RC() */
  readonly config = computed<ReadingConfig>(() => ({
    ...DEFAULT_READING_CONFIG,
    ...(this.storage.get<Partial<ReadingConfig>>('rcfg') ?? {}),
  }));

  /** Newest first. Old: books() */
  readonly books = computed(() => this.storage.list<Book>('b-').sort((a, b) => (b.t || 0) - (a.t || 0)));

  /** The books waiting to be read, in the user's order. */
  readonly want = computed(() => wantList(this.books()));

  /** True when the user added any book (stats count reading only then). Old: hasB */
  readonly hasBooks = computed(() => this.books().length > 0);

  /** Pages read per book on a day (deleted books don't count). Old: rlog */
  log(dayKey: string): ReadingLog {
    const v = this.storage.get<{ v?: ReadingLog }>('r-' + dayKey)?.v ?? {};
    return Object.fromEntries(Object.entries(v).filter(([id]) => this.storage.get(id)));
  }

  /** Pages read on a day. Old: rDay */
  pagesOn(dayKey: string): number {
    return totalPages(this.log(dayKey));
  }

  /** Pages read in a year (all "r-<year>..." records). */
  pagesInYear(year: string): number {
    return this.storage.keys().filter((x) => x.startsWith('r-' + year)).reduce((a, x) => a + this.pagesOn(x.slice(2)), 0);
  }

  /** Days in a row with some reading (today may still be empty). Old: rStreak */
  streak(): number {
    let d = new Date(), n = 0;
    if (!this.pagesOn(toDayKey(d))) d = addDays(d, -1);
    while (this.pagesOn(toDayKey(d))) { n++; d = addDays(d, -1); }
    return n;
  }

  /** Old: bookEta (with bookPace from the logs) */
  eta(b: Book): string {
    const now = new Date();
    const pace = bookPace(b, (i) => this.log(toDayKey(addDays(now, -i)))[b.k] || 0, now);
    return bookEta(b, pace, this.config().daily, now);
  }

  setConfig(field: keyof ReadingConfig, value: number): void {
    this.storage.put('rcfg', { ...this.config(), [field]: value });
  }

  /** Old: rAdd */
  private addPages(dayKey: string, id: string, n: number): void {
    const o = { ...this.log(dayKey) };
    o[id] = Math.max(0, (o[id] || 0) + n);
    if (!o[id]) delete o[id];
    this.storage.put('r-' + dayKey, { v: o });
  }

  /** Move the book to page `x`, logging the difference on `dayKey` (default today). Old: setPage */
  setPage(id: string, x: number, dayKey?: string): void {
    const b = this.storage.get<Book>(id);
    if (!b) return;
    x = Math.max(0, Math.round(x));
    if (b.pages) x = Math.min(b.pages, x);
    const diff = x - (b.cur || 0);
    if (!diff) return;
    const kk = dayKey || todayKey();
    this.addPages(kk, id, diff);
    const nb: Book = { ...b, cur: x };
    if (nb.status !== 'reading') {
      nb.status = 'reading';
      nb.started = nb.started || kk;
    }
    if (b.pages && x >= b.pages) {
      nb.status = 'done';
      nb.finished = kk;
      this.toast.show('مبروك! خلصت «' + b.title + '»');
    }
    this.storage.put(id, nb);
  }

  /** Today's reading started at page `from`: what is before it was read earlier and is not counted today. */
  startTodayFrom(b: Book, from: number): void {
    const x = Math.max(0, b.pages ? Math.min(b.pages, from) : from), cur = Math.max(b.cur || 0, x), day = todayKey();
    const before = this.storage.get<Book>(b.k), log = this.log(day);
    this.addPages(day, b.k, cur - x - (log[b.k] || 0));
    this.storage.put(b.k, { ...b, cur, started: b.started === day && x ? '' : b.started });
    this.toast.show('اتظبطت', () => { this.storage.put('r-' + day, { v: log }); this.storage.put(b.k, before!); });
  }

  /** "+5" buttons. Old: rp */
  addToPage(id: string, n: number, dayKey?: string): void {
    const b = this.storage.get<Book>(id);
    if (b) this.setPage(id, (b.cur || 0) + n, dayKey);
  }

  /** Swap a waiting book with the one above (-1) or below (+1). */
  moveWant(i: number, by: -1 | 1): void {
    const list = [...this.want()], j = i + by;
    if (!list[i] || !list[j]) return;
    [list[i], list[j]] = [list[j], list[i]];
    this.storage.putMany(list.map((b, n) => ({ ...b, ord: n + 1 })).filter((b) => this.storage.get<Book>(b.k)?.ord !== b.ord).map((b) => [b.k, b]));
  }

  /** Old: bdone */
  finish(b: Book): void {
    if (b.pages && (b.cur || 0) < b.pages) this.setPage(b.k, b.pages);
    else this.storage.put(b.k, { ...b, status: 'done', finished: todayKey() });
  }

  /** Old: bstart */
  start(b: Book): void {
    this.storage.put(b.k, { ...b, status: 'reading', started: b.started || todayKey() });
  }

  /** Old: bagain */
  readAgain(b: Book): void {
    this.storage.put(b.k, { ...b, status: 'reading', cur: 0, started: todayKey(), finished: '' });
  }

  /** Same star again clears the rating. Old: brate */
  rate(b: Book, n: number): void {
    this.storage.put(b.k, { ...b, rate: n === b.rate ? 0 : n });
  }

  /** Delete the book and every page logged for it, as if it was never added. Undo brings all back. Old: bdel */
  remove(b: Book): void {
    const old = this.storage.get<Book>(b.k);
    if (!old) return;
    const before: Array<[string, object]> = [[old.k, old]];
    const emptied: string[] = [old.k];
    const changed: Array<[string, object]> = [];
    for (const day of this.storage.keys().filter((k) => /^r-\d/.test(k))) {
      const record = this.storage.get<{ v?: ReadingLog }>(day)!;
      if (!record.v || !(b.k in record.v)) continue;
      before.push([day, record]);
      const { [b.k]: _, ...rest } = record.v;
      if (Object.keys(rest).length) changed.push([day, { ...record, v: rest }]);
      else emptied.push(day);
    }
    this.storage.putMany(changed);
    this.storage.removeMany(emptied);
    this.toast.show('اتمسح «' + old.title + '» وكل اللي اتسجل عنه', () => this.storage.putMany(before));
  }

  /** Old: rSubmit 'book' */
  addBook(v: { title: string; author: string; pages: number; cat: string; status: BookStatus; cur?: number; finished?: string }): void {
    const st = v.status, cur = st !== 'reading' ? 0 : Math.max(0, v.pages ? Math.min(v.pages, v.cur || 0) : v.cur || 0);
    // Once the list has an order, a new book goes to its end.
    const last = Math.max(0, ...this.want().map((b) => b.ord || 0));
    this.storage.put('b-' + uid(), {
      title: v.title, author: v.author, pages: v.pages, cat: v.cat, status: st,
      // Pages and books read before today are not today's reading: no log, and no made-up dates.
      cur: st === 'done' ? v.pages : cur,
      started: st === 'reading' && !cur ? todayKey() : '',
      finished: st === 'done' ? v.finished || '' : '',
      rate: 0, q: [], t: Date.now(), ...(st === 'want' && last ? { ord: last + 1 } : {}),
    });
  }

  /** "عدّل الكتاب". The page reached never goes past the new number of pages. */
  editBook(id: string, v: { title: string; author: string; pages: number; cat: string; finished: string }): void {
    const b = this.storage.get<Book>(id);
    if (!b) return;
    const { finished, ...fields } = v, done = b.status === 'done';
    const cur = done ? v.pages : v.pages ? Math.min(v.pages, b.cur || 0) : b.cur;
    this.storage.put(id, { ...b, ...fields, cur, finished: done ? finished : b.finished });
    this.toast.show('اتحفظ');
  }

  /** Old: rSubmit 'quote' */
  addQuote(id: string, text: string, page: number): void {
    const b = this.storage.get<Book>(id);
    if (b) this.storage.put(b.k, { ...b, q: [...(b.q || []), { text, page }] });
  }

  editQuote(id: string, i: number, text: string, page: number): void {
    const b = this.storage.get<Book>(id);
    if (b) this.storage.put(id, { ...b, q: (b.q || []).map((x, j) => (j === i ? { text, page } : x)) });
  }

  /** Old: qdel */
  removeQuote(b: Book, i: number): void {
    this.storage.put(b.k, { ...b, q: (b.q || []).filter((_, j) => j !== i) });
    this.toast.show('اتمسح الاقتباس', () => this.storage.put(b.k, b));
  }
}

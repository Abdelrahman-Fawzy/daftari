/**
 * The daily plan: new memorization, review groups, khatmas, ratings.
 * Pure functions: they get the page index, the config, the status and the day,
 * and never save anything (the data/ services do that).
 */
import { addDays, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { MUSHAF_PAGES as QN, LINES_PER_PAGE as QL } from '../../../shared/data/quran.data';
import {
  daysText, divideKhatma, juzOf, juzRange, memorizationOrder, pageList, pageSurahNames, pagesText, rangeJuzName,
  rangeText, splitName,
} from './mushaf';
import { GroupId, KhatmaProgress, KhatmaRound, MemoryIndex, PageRecord, QuranConfig, QuranDay, QuranStatus } from './quran.models';

/** Old qrC(): all page records of the 30 "qp-" docs in one index. */
export function buildIndex(juzDocs: Array<{ p?: Record<string, PageRecord> } | undefined>): MemoryIndex {
  const P: Record<number, PageRecord> = {};
  juzDocs.forEach((d) => { if (d && d.p) for (const p in d.p) P[+p] = d.p[p]; });
  const ks = Object.keys(P).map(Number);
  const mem = ks.filter((p) => P[p].s === 2).sort((a, b) => a - b);
  return { P, mem, memSet: new Set(mem), lrn: ks.filter((p) => P[p].s === 1) };
}

/** Memorized but last rated «فيها غلطات» or «نسيتها» (old qrWeak) */
export const isWeak = (o: PageRecord | null | undefined) => !!o && o.s === 2 && (o.r === 3 || o.r === 2);

/** A new rating for a page: next due day grows when it is good, comes back soon when not (old qrRate) */
export function ratePage(old: PageRecord | null | undefined, r: number, k: string): PageRecord {
  const o: PageRecord = { ...(old || {}) }, iv = o.iv || 1;
  o.s = 2;
  o.iv = r === 1 ? Math.min(90, Math.max(2, Math.round(iv * 2.2))) : r === 2 ? Math.max(1, Math.round(iv * 0.5)) : 1;
  o.l = k;
  o.due = toDayKey(addDays(fromDayKey(k), o.iv));
  o.r = r;
  o.ok = (o.ok || 0) + (r === 1 ? 1 : 0);
  o.bad = (o.bad || 0) + (r === 2 ? 1 : 0);
  o.miss = (o.miss || 0) + (r === 3 ? 1 : 0);
  return o;
}

/* ---------- khatma rounds ---------- */

export interface KhatmaState {
  /** start of the current round */
  s: string;
  /** today's wird index and how many wirds have passed (same number) */
  i: number;
  pos: number;
  dn: number[];
  /** missed wird indexes and the day each one belonged to */
  miss: number[];
  dates: string[];
  behind: number;
  today: boolean;
  /** no wird today: the khatma was finished, or the next round starts tomorrow */
  wait?: boolean;
  /** the khatma was finished and the user has not started another */
  ended?: boolean;
  /** the round's days passed with missed wirds left */
  over?: boolean;
  /** no khatma yet: the user chose a coming day to start it (the day is `s`) */
  planned?: boolean;
  rest: boolean;
  n: number;
  h: string[];
  /** the round before this one, when it was started but not finished */
  prev: KhatmaRound | null;
}

const dayAfter = (k: string, n = 1) => toDayKey(addDays(fromDayKey(k), n));

/**
 * Finished, and the next one not started by the user. A finished khatma is saved with the
 * day after it as the start, so this also holds for the ones finished in older versions.
 */
const isEnded = (o: KhatmaProgress) =>
  !o.go && !o.dn?.length && !o.pos && !!o.s && (o.h || []).some((x) => dayAfter(x) === o.s);

/** Where a khatma of N wirds stands on day k: one wird a day, rest days skipped (old qrKState) */
export function khatmaState(o: KhatmaProgress | undefined, N: number, k: string): KhatmaState {
  o = o || {};
  N = Math.max(1, N);
  const s = o.s || k;
  const dn = Array.isArray(o.dn) ? [...o.dn] : [...Array(Math.min(N, o.pos || 0)).keys()];
  const R = new Set(o.rest || []), dates: string[] = [];
  let i = 0;
  const prev = o.pv || null, ended = isEnded(o);
  if (ended || s > k) return { s, i: 0, pos: 0, dn: [], miss: [], dates: [], behind: 0, today: true, wait: true, ended, planned: !ended && !((o.h || []).at(-1) === k && s === dayAfter(k)), rest: false, n: o.n || 0, h: o.h || [], prev };
  for (let x = fromDayKey(s); i < N && toDayKey(x) < k; x = addDays(x, 1)) {
    const kx = toDayKey(x);
    if (R.has(kx)) continue;
    dates[i] = kx;
    i++;
  }
  const over = i >= N;
  if (!over) dates[i] = k;
  const miss: number[] = [];
  for (let j = 0; j < i; j++) if (!dn.includes(j)) miss.push(j);
  return { s, i, pos: i, dn, miss, dates, behind: miss.length, today: dn.includes(i), over, rest: R.has(k), n: o.n || 0, h: o.h || [], prev };
}

/** The first day the next khatma may start on: after the finished one, or after the days of the one that passed. */
export function earliestStart(prev: KhatmaProgress | undefined, N: number, k: string): string {
  const K = khatmaState(prev, N, k);
  return K.ended ? K.s : K.over ? dayAfter(K.dates[N - 1]) : '';
}

/** The user starts the next khatma on `from`: by default today, or tomorrow when the last one was finished today. */
export function startKhatma(prev: KhatmaProgress | undefined, N: number, k: string, from = k): KhatmaProgress | null {
  const K = khatmaState(prev, N, k);
  if (!K.ended && !K.over) return null;
  const min = earliestStart(prev, N, k), s = from < min ? min : from;
  const o: KhatmaProgress = {
    ...(prev || {}), s, dn: [], pg: 0, go: 1, rest: (prev?.rest || []).filter((x) => x >= s),
    off: withStop(prev, K.ended ? K.s : dayAfter(K.dates[N - 1]), dayAfter(s, -1)),
  };
  delete o.pos;
  if (K.over) {
    // Keep the unfinished round, or the wirds missed in it could never be marked.
    if (K.dn.length) o.pv = { d: K.dates, dn: K.dn };
    else delete o.pv;
  }
  return o;
}

/** Starts the khatma over on day s, whatever was done in it. The days from today until then ask for nothing. */
export function restartKhatma(prev: KhatmaProgress | undefined, k: string, s: string): KhatmaProgress {
  const bound = s < k ? s : k;
  const off = (prev?.off || []).filter(([a]) => a < bound).map(([a, b]): [string, string] => [a, b < bound ? b : dayAfter(bound, -1)]);
  const o: KhatmaProgress = { ...(prev || {}), s, dn: [], pg: 0, rest: [], go: 1, off: withStop({ off }, k, dayAfter(s, -1)) };
  delete o.pos;
  delete o.pv;
  return o;
}

/** Adds the days from..to to the ones with no khatma running. */
function withStop(o: KhatmaProgress | undefined, from: string, to: string): Array<[string, string]> {
  const off = o?.off || [];
  return from <= to ? [...off, [from, to]] : off;
}

/** No khatma was running on day k, so no wird was asked for. */
export function noKhatmaOn(o: KhatmaProgress | undefined, N: number, k: string): boolean {
  if (!o) return false;
  if ((o.off || []).some(([a, b]) => k >= a && k <= b)) return true;
  if (k < (o.s || k)) return false;
  const K = khatmaState(o, N, k);
  return !!(K.ended || K.over);
}

/**
 * Marks wird j of a khatma as done (old qrKMark). Returns the new progress,
 * whether the khatma just finished, or null when the next round has not started.
 */
export function markKhatmaWird(
  prev: KhatmaProgress | undefined, N: number, k: string, j: number, extra?: Partial<KhatmaProgress>,
): { next: KhatmaProgress; finished: boolean } | null {
  const K = khatmaState(prev, N, k);
  if (K.wait) return null;
  const dn = [...new Set([...K.dn, j])];
  let o: KhatmaProgress = { ...(prev || {}), ...(extra || {}), s: K.s, dn, go: 1 };
  delete o.pos;
  delete o.pv;
  let finished = false;
  if (dn.length >= N) {
    o = { s: toDayKey(addDays(fromDayKey(k), 1)), dn: [], pg: 0, n: (K.n || 0) + 1, h: [...K.h, k], rest: [],
      off: K.over ? withStop(prev, dayAfter(K.dates[N - 1]), k) : prev?.off || [] };
    finished = true;
  }
  if (K.prev) o.pv = K.prev;
  return { next: o, finished };
}

/** Takes wird j of the current round back out of the done ones. */
export function unmarkKhatmaWird(prev: KhatmaProgress | undefined, N: number, k: string, j: number): KhatmaProgress {
  const K = khatmaState(prev, N, k);
  const o: KhatmaProgress = { ...(prev || {}), s: K.s, dn: K.dn.filter((x) => x !== j), go: 1 };
  delete o.pos;
  delete o.pv;
  if (K.prev) o.pv = K.prev;
  return o;
}

/**
 * Marks a missed wird of the round before this one. When it was the last one missing,
 * that khatma is complete and gets counted.
 */
export function markPreviousWird(
  prev: KhatmaProgress | undefined, N: number, k: string, j: number,
): { next: KhatmaProgress; finished: boolean } | null {
  const K = khatmaState(prev, N, k);
  if (!K.prev) return null;
  const dn = [...new Set([...K.prev.dn, j])], finished = dn.length >= K.prev.d.length;
  const o: KhatmaProgress = { ...(prev || {}), s: K.s, dn: K.dn };
  delete o.pos;
  if (finished) {
    delete o.pv;
    o.n = K.n + 1;
    o.h = [...K.h, k];
  } else o.pv = { d: K.prev.d, dn };
  return { next: o, finished };
}

/* ---------- new memorization ---------- */

export interface NewPlan {
  segs: Array<{ p: number; a: number; b: number }>;
  lines: number;
}

/** Today's new lines: from the saved position, skipping memorized pages (old qrNewPlan) */
export function newMemorizationPlan(C: MemoryIndex, c: QuranConfig, st: QuranStatus): NewPlan | null {
  if (c.dir === 'none' || !c.amt) return null;
  const ord = memorizationOrder(c.dir);
  let cur = st.cur && !C.memSet.has(st.cur.p) ? { ...st.cur } : null;
  if (!cur) {
    const p = ord.find((x) => !C.memSet.has(x));
    if (!p) return null;
    cur = { p, l: (C.P[p] && C.P[p].s === 1 && C.P[p].ln) || 0 };
  }
  const segs: NewPlan['segs'] = [];
  let i = ord.indexOf(cur.p), l = cur.l, left = c.amt;
  while (left > 0 && i >= 0 && i < ord.length) {
    const p = ord[i], take = Math.min(left, QL - l);
    segs.push({ p, a: l + 1, b: l + take });
    left -= take;
    l += take;
    if (l >= QL) {
      i++;
      while (i < ord.length && C.memSet.has(ord[i])) i++;
      l = 0;
    }
  }
  return segs.length ? { segs, lines: c.amt - left } : null;
}

/* ---------- review groups ---------- */

/** The last pages memorized («القريب»), topped up with neighbours of the current position (old qrNear) */
export function nearPages(C: MemoryIndex, c: QuranConfig, k: string): number[] {
  if (c.mode === 'khatim') return []; // nothing is new for those who finished
  const L = C.mem
    .filter((p) => C.P[p].m && C.P[p].m! < k)
    .sort((a, b) => (C.P[b].m! < C.P[a].m! ? -1 : C.P[b].m! > C.P[a].m! ? 1 : b - a))
    .slice(0, c.near);
  if (L.length < c.near && C.mem.length) {
    const S = new Set(L), ord = memorizationOrder(c.dir === 'fwd' ? 'fwd' : 'back'), fr = ord.find((p) => !C.memSet.has(p));
    const cand = fr == null ? [...C.mem]
      : c.dir === 'fwd' ? C.mem.filter((p) => p < fr).sort((a, b) => b - a)
      : C.mem.filter((p) => p > fr).sort((a, b) => a - b);
    for (const p of cand) {
      if (L.length >= c.near) break;
      if (!S.has(p) && !(C.P[p].m && C.P[p].m! >= k)) { L.push(p); S.add(p); }
    }
  }
  return L.sort((a, b) => a - b);
}

/** Memorized pages that are not «القريب» (old qrFarList) */
export function farList(C: MemoryIndex, c: QuranConfig, k: string): number[] {
  const nr = new Set(nearPages(C, c, k));
  return C.mem.filter((p) => !nr.has(p));
}

/** Next far / cycle pages after the last reviewed one; wrap = the cycle ends today (old qrFar) */
export function farPages(C: MemoryIndex, c: QuranConfig, k: string, fpp: number) {
  const L = farList(C, c, k);
  if (!L.length) return { pages: [] as number[], L, wrap: false };
  const n = c.sys === 'cycle' ? Math.ceil(L.length / Math.max(1, c.cyc)) : Math.min(L.length, c.far);
  let i = L.findIndex((p) => p > (fpp || 0));
  if (i < 0) i = 0;
  const pages: number[] = [];
  for (let x = 0; x < n; x++) pages.push(L[(i + x) % L.length]);
  return { pages, L, wrap: i + n >= L.length };
}

/** Pages offered by the smart review on a day with nothing due. */
const EARLY_PAGES = 10;

/** Smart review: pages whose due day came, oldest first, up to the cap (old qrSrs) */
export function smartDuePages(C: MemoryIndex, c: QuranConfig, k: string) {
  const nr = new Set(nearPages(C, c, k));
  const due = C.mem
    .filter((p) => !nr.has(p) && (C.P[p].due || k) <= k)
    .sort((a, b) => ((C.P[a].due || '') < (C.P[b].due || '') ? -1 : (C.P[a].due || '') > (C.P[b].due || '') ? 1 : a - b));
  if (!due.length && c.mode === 'khatim' && !C.mem.some((p) => C.P[p].l === k)) {
    // Those who finished always have a wird: the pages whose day comes first.
    const early = [...C.mem].sort((a, b) => (C.P[a].due! < C.P[b].due! ? -1 : C.P[a].due! > C.P[b].due! ? 1 : a - b));
    return { pages: early.slice(0, Math.min(c.cap, EARLY_PAGES)).sort((a, b) => a - b), more: 0, early: true };
  }
  return { pages: due.slice(0, c.cap), more: Math.max(0, due.length - c.cap), early: false };
}

/** Weak pages that are due, not already in another group (old qrWeakDue) */
export function weakDuePages(C: MemoryIndex, c: QuranConfig, k: string, skip: Set<number>): number[] {
  return C.mem.filter((p) => isWeak(C.P[p]) && (C.P[p].due || k) <= k && !skip.has(p)).slice(0, c.wk);
}

/** Pages per moving-window unit: juz when everything is memorized, else groups of 20 pages (old QJU) */
const UNIT_PAGES = 20;

/** Units of the review khatma (old qrUnits) */
export function reviewUnits(C: MemoryIndex, c: QuranConfig): number[][] {
  let U: number[][];
  if (C.mem.length === QN) {
    U = [...Array(30)].map((_, j) => {
      const [a, b] = juzRange(j + 1), L: number[] = [];
      for (let p = a; p <= b; p++) L.push(p);
      return L;
    });
  } else {
    U = [];
    for (let i = 0; i < C.mem.length; i += UNIT_PAGES) U.push(C.mem.slice(i, i + UNIT_PAGES));
  }
  return c.kr ? U.reverse() : U;
}

/** Number of wirds in the review khatma (old qrKN) */
export const reviewKhatmaLength = (C: MemoryIndex, c: QuranConfig) =>
  c.kt === 'slide' ? Math.max(1, reviewUnits(C, c).length) : c.kd;

/** "ختمة كل ٧ أيام · …" (old qrKDesc) */
export function reviewKhatmaText(C: MemoryIndex, c: QuranConfig): string {
  if (c.sys === 'srs') return `المراجعة الذكية · لحد ${pagesText(c.cap)} في اليوم`;
  if (c.kt === 'ends') return `ختمة كل ${daysText(c.kd)} · من أول المصحف وآخره`;
  if (c.kt === 'fix') return `ختمة كل ${daysText(c.kd)} · وتثبيت جزء كل ${daysText(c.kf)}`;
  return c.kt === 'slide'
    ? `${arNum(c.kw)} أجزاء في اليوم بالتكرار · الختمة في ${daysText(reviewKhatmaLength(C, c))}`
    : `ختمة كل ${daysText(c.kd)} · ${splitName(c.kd, c.km)}`;
}

export interface KhatmaDay {
  pages: number[];
  txt: string;
  /** small line under the text (moving window: which unit comes in / goes out) */
  note?: string;
  sub: string;
}

/** The pages of wird i of the review khatma (old qrKDay) */
export function reviewKhatmaDay(C: MemoryIndex, c: QuranConfig, i: number, K?: KhatmaState): KhatmaDay {
  const full = C.mem.length === QN, N = reviewKhatmaLength(C, c);
  i = i % N;
  if (c.kt === 'slide') {
    const U = reviewUnits(C, c), n = U.length, W = Math.min(Math.max(1, c.kw), n), ids: number[] = [];
    for (let x = 0; x < W; x++) ids.push((i + x) % n);
    const nm = (x: number) => (full ? arNum(juzOf(U[x][0])) : arNum(x + 1)), w = full ? 'الجزء' : 'المجموعة';
    let txt = `${full ? 'الأجزاء' : 'المجموعات'} ${ids.map(nm).join(' و')}`;
    if (!full) txt += ` (صفحات ${ids.map((x) => arNum(U[x][0]) + '–' + arNum(U[x][U[x].length - 1])).join('، ')})`;
    let note: string | undefined;
    if (W > 1 && ((K && K.n) || i >= W - 1)) note = `${w} ${nm(ids[W - 1])} داخل جديد، و${w} ${nm(ids[0])} آخر مرة ليه في الختمة دي`;
    return { pages: ids.flatMap((x) => U[x]), txt, note, sub: `${arNum(i + 1)} من ${arNum(N)} · التكرار: ${arNum(W)} ${W <= 10 ? 'أجزاء' : 'جزء'} في اليوم` };
  }
  if (c.kt === 'ends') {
    // Part i from the start and part i from the end, until they meet in the middle.
    const parts = 2 * N, D = full ? divideKhatma(parts, 'auto') : null, L = C.mem;
    const part = (x: number) => (D ? pageList(...D[x]) : L.slice(Math.round((x * L.length) / parts), Math.round(((x + 1) * L.length) / parts)));
    const A = part(i), B = part(parts - 1 - i);
    const txt = [A.length ? 'أول المصحف: ' + rangeText(A) : '', B.length ? 'آخره: ' + rangeText(B) : ''].filter(Boolean).join('، و');
    return { pages: [...A, ...B], txt, sub: `${arNum(i + 1)} من ${arNum(N)} · من أول المصحف وآخره` };
  }
  const ii = c.kr ? N - 1 - i : i;
  let a: number, b: number, pages: number[] = [];
  if (full) {
    [a, b] = divideKhatma(N, c.km)[ii];
    for (let p = a; p <= b; p++) pages.push(p);
  } else {
    const L = C.mem, x = Math.round((ii * L.length) / N), y = Math.round(((ii + 1) * L.length) / N);
    pages = L.slice(x, y);
    a = pages[0];
    b = pages[pages.length - 1];
  }
  const txt = pages.length ? rangeText(pages) + ' · ' + rangeJuzName(a, b) : '';
  if (c.kt === 'fix') {
    // The juz goes on from khatma to khatma, so a short khatma still reaches all of them.
    const U = reviewUnits(C, c), day = (K?.n || 0) * N + i, u = Math.floor(day / c.kf) % U.length;
    const name = full ? `الجزء ${arNum(juzOf(U[u][0]))}` : `صفحات ${arNum(U[u][0])}–${arNum(U[u][U[u].length - 1])}`, own = new Set(pages);
    return {
      pages: [...pages, ...U[u].filter((p) => !own.has(p))], txt: `${txt}، ومعاه تثبيت ${name}`,
      note: `${name} بيتكرر معاك ${daysText(c.kf)}، والنهارده اليوم رقم ${arNum((day % c.kf) + 1)}`,
      sub: `${arNum(i + 1)} من ${arNum(N)} · ختمة وجزء تثبيت`,
    };
  }
  return {
    pages,
    txt,
    sub: `${arNum(i + 1)} من ${arNum(N)} · ${full ? splitName(N, c.km) : 'محفوظك مقسوم بالتساوي'}`,
  };
}

/** n pages picked from L, always the same for the same day (old qrRand) */
export function randomPages(k: string, n: number, L: number[]): number[] {
  let h = 0;
  for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const A = [...L], o: number[] = [];
  while (o.length < n && A.length) {
    h = (h * 1103515245 + 12345) >>> 0;
    o.push(A.splice(h % A.length, 1)[0]);
  }
  return o.sort((a, b) => a - b);
}

export interface ReviewGroup {
  id: GroupId;
  t: string;
  sub: string;
  pages: number[];
  txt?: string;
  note?: string;
  wrap?: boolean;
  /** review khatma: wird index, big wird (split over prayers), state */
  i?: number;
  big?: boolean;
  K?: KhatmaState;
  done: boolean;
}

/** The day's review groups (old qrGroups). Done groups keep the pages they had. */
export function reviewGroups(C: MemoryIndex, c: QuranConfig, st: QuranStatus, q: QuranDay, k: string): ReviewGroup[] {
  const G: ReviewGroup[] = [], done = q.g || {};
  if (c.sys !== 'khatm') {
    const nr = nearPages(C, c, k);
    if (nr.length) G.push({ id: 'q', t: 'القريب', sub: `آخر ${pagesText(nr.length)} حفظتها`, pages: done.q || nr, done: !!done.q });
  }
  if (c.sys === 'tri' || c.sys === 'cycle') {
    const F = farPages(C, c, k, st.fpp || 0);
    if (F.pages.length || done.f) {
      G.push({
        id: 'f',
        t: c.sys === 'cycle' ? 'دورة المراجعة' : 'البعيد',
        sub: c.sys === 'cycle' ? `محفوظك كله كل ${daysText(c.cyc)}` : `${pagesText(c.far)} بالدور`,
        pages: done.f || F.pages, wrap: F.wrap, done: !!done.f,
      });
    }
  }
  if (c.sys === 'srs') {
    const S = smartDuePages(C, c, k);
    if (S.pages.length || done.s) {
      G.push({ id: 's', t: 'المراجعة الذكية', sub: S.early ? 'مفيش صفحات ميعادها النهارده، ودي أقرب صفحات' : S.more ? `فيه ${pagesText(S.more)} متأخرة كمان` : 'الصفحات اللي جه ميعادها', pages: done.s || S.pages, done: !!done.s });
    }
  }
  if (c.sys === 'khatm' && C.mem.length) {
    const N = reviewKhatmaLength(C, c), K = khatmaState(st.kh, N, k), dk0 = done.k;
    const dk = dk0 && !K.planned && (K.wait || dk0.i % N === K.i) ? dk0 : null;
    if (K.over || K.planned || (K.ended && !dk)) {
      // No khatma is running: the day card offers to start one, or says when it starts.
    } else if (K.wait && !dk) {
      G.push({ id: 'k', t: 'ورد المراجعة', sub: 'الختمة الجاية تبدأ بكره', pages: [], txt: 'ختمت ختمة المراجعة، ربنا يتقبّل.', i: 0, big: true, K, done: true });
    } else {
      const i = dk ? dk.i % N : K.i, D = reviewKhatmaDay(C, c, i, K);
      // K.today without dk: marked ahead in the schedule, then a rest day moved its date.
      G.push({ id: 'k', t: 'ورد المراجعة', sub: D.sub, pages: dk ? dk.p : D.pages, txt: D.txt, note: D.note, i, big: true, K, done: !!dk || K.today });
    }
  }
  const used = new Set(G.flatMap((g) => g.pages));
  if (c.rt > 0 && C.mem.length) {
    const pk = done.r || randomPages(k, c.rt, C.mem.filter((p) => !used.has(p)));
    if (pk.length) {
      G.push({
        id: 'r', t: 'تسميع عشوائي', sub: 'سمّع من غير ما تبص، أو خلّي حد يسمّعلك', pages: pk,
        txt: pk.map((p) => 'صفحة ' + arNum(p) + ' (' + pageSurahNames(p) + ')').join('، '), done: !!done.r,
      });
      pk.forEach((p) => used.add(p));
    }
  }
  if (c.sys !== 'srs') {
    const w = done.w || weakDuePages(C, c, k, used);
    if (w.length) G.push({ id: 'w', t: 'تثبيت الضعيف', sub: 'صفحات غلطت فيها أو نسيتها', pages: w, done: !!done.w });
  }
  return G;
}

/* ---------- day score ---------- */

/**
 * The Quran part of the day's percentage, null when it does not count (old qrScore).
 * free: no review / tilawa khatma was running that day, so nothing done is not held against it.
 */
export function quranDayScore(
  c: QuranConfig | null, q: QuranDay | undefined, memorizedCount: number, k: string, free = { review: false, tilawa: false },
): number | null {
  if (!c || k < c.since) return null;
  q = q || {};
  const a: number[] = [];
  if (c.dir !== 'none' && c.amt && memorizedCount < QN && !q.rn) a.push(Math.min(100, ((q.nw || 0) / c.amt) * 100));
  const review = q.g && Object.keys(q.g).length ? 100 : q.rv && Object.keys(q.rv).length ? 60 : 0;
  if (!q.rr && (review || !free.review)) a.push(review);
  const tilawa = q.td && q.td.length ? 100 : 0;
  if (c.tl && (tilawa || !free.tilawa)) a.push(tilawa);
  if (!a.length) return null;
  return a.reduce((x, y) => x + y, 0) / a.length;
}

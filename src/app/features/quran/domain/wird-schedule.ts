/**
 * The dated list of wirds, for the review and for the tilawa: the missed ones,
 * today's, and the coming ones until the period the user chose ends.
 * Pure functions, nothing is saved here.
 */
import { addDays, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { daysBetween, daysText, divideKhatma, pageList, pagesText, rangeJuzName, rangeText } from './mushaf';
import { GroupId, KhatmaRound, MemoryIndex, QuranConfig, QuranDay, QuranStatus } from './quran.models';
import { KhatmaState, farList, farPages, khatmaState, nearPages, reviewKhatmaDay, reviewKhatmaLength } from './review-plan';

export type WirdKind = 'review' | 'tilawa';

export interface Wird {
  kind: WirdKind;
  /** index in its round */
  j: number;
  /** of the round before the current one */
  previous: boolean;
  day: string;
  status: 'done' | 'missed' | 'today' | 'next';
  /** Can be marked done or not done now. */
  canMark: boolean;
  /** Set for the review systems that are not a khatma: the day's review group. */
  group?: GroupId;
  pages: number[];
  text: string;
}

export interface WirdSchedule {
  /** Every wird of the current round, by date. */
  round: Wird[];
  /** The previous round's missed wirds, then the current round's. */
  missed: Wird[];
  /** The rounds of a khatma: when one ends, the user starts the next. */
  khatma: boolean;
  /** The review system in a few words, when it is not a khatma. */
  note?: string;
}

type PagesOf = (j: number) => { pages: number[]; text: string };

/** The round of a khatma with a date on every wird. */
function khatmaSchedule(kind: WirdKind, K: KhatmaState, N: number, tk: string, of: PagesOf): WirdSchedule {
  // Before a new round starts, its first day is K.s. A rest today pushes the coming wirds one day.
  const first = K.wait ? K.s : tk, shift = K.rest && !K.today ? 1 : 0;
  const make = (j: number, day: string, status: Wird['status'], previous = false): Wird =>
    ({ kind, j, previous, day, status, canMark: !K.wait, ...of(j) });
  const round: Wird[] = [];
  for (let j = 0; j < N && !K.ended; j++) {
    const day = j < K.i ? K.dates[j] : toDayKey(addDays(fromDayKey(first), j - K.i + shift));
    round.push(make(j, day, K.dn.includes(j) ? 'done' : j < K.i ? 'missed' : day === tk ? 'today' : 'next'));
  }
  const old: KhatmaRound = K.prev ?? { d: [], dn: [] };
  const before = old.d.flatMap((day, j) => (old.dn.includes(j) ? [] : [make(j, day, 'missed', true)]));
  return {
    round,
    missed: [...before, ...round.filter((w) => w.status === 'missed')],
    khatma: true,
  };
}

/** The tilawa khatma's wirds. */
export function tilawaSchedule(c: QuranConfig, st: QuranStatus, tk: string): WirdSchedule {
  const D = divideKhatma(c.td, c.tm);
  return khatmaSchedule('tilawa', khatmaState(st.t, c.td, tk), c.td, tk, (j) => {
    const [a, b] = D[j], pages = pageList(a, b);
    return { pages, text: `${rangeText(pages)} · ${rangeJuzName(a, b)}` };
  });
}

/** Days shown for the smart review, whose dates depend on every rating. */
const SMART_DAYS = 30;

/** The review wirds: the khatma's, or what is coming in the other review systems. */
export function reviewSchedule(C: MemoryIndex, c: QuranConfig, st: QuranStatus, q: QuranDay, tk: string): WirdSchedule | null {
  if (!C.mem.length) return null;
  if (c.sys === 'khatm') {
    const N = reviewKhatmaLength(C, c), K = khatmaState(st.kh, N, tk);
    return khatmaSchedule('review', K, N, tk, (j) => {
      const D = reviewKhatmaDay(C, c, j, K);
      return { pages: D.pages, text: D.txt };
    });
  }
  const parts = c.sys === 'srs' ? smartParts(C, c, tk) : cycleParts(C, c, st, q, tk);
  const group: GroupId = c.sys === 'srs' ? 's' : 'f', done = q.g?.[group];
  // Once today's group is saved the plan moves on, so today's row comes from what was saved.
  const rows = done ? [{ after: 0, pages: done }, ...parts.filter((x) => x.after > 0)] : parts;
  if (!rows.length) return null;
  const round = rows.map(({ after, pages }, j): Wird => ({
    kind: 'review', j, previous: false, day: toDayKey(addDays(fromDayKey(tk), after)), group, canMark: !after, pages,
    status: after ? 'next' : done ? 'done' : 'today',
    // With gaps, or when the cycle wraps, "from 8 to 604" would be wrong: list the parts.
    text: c.sys === 'srs' || pages.some((p, x) => x > 0 && p !== pages[x - 1] + 1) ? `${pagesText(pages.length)}: ${listText(pages)}` : rangeText(pages),
  }));
  return {
    round, missed: [], khatma: false,
    note: c.sys === 'srs'
      ? `مواعيد الصفحات في ${daysText(SMART_DAYS)} الجايين، وبتتغير مع كل تقييم.`
      : 'لو فاتك يوم الدور بيستناك وبيكمّل من نفس المكان، والتواريخ بتتحرك معاه.',
  };
}

/** "١٠٦–١٢٥، ١٣٠": sorted pages, neighbours joined. */
function listText(pages: number[]): string {
  const runs: Array<[number, number]> = [];
  for (const p of [...pages].sort((x, y) => x - y)) {
    const last = runs[runs.length - 1];
    if (last && p === last[1] + 1) last[1] = p;
    else runs.push([p, p]);
  }
  return runs.map(([x, y]) => (x === y ? arNum(x) : arNum(x) + '–' + arNum(y))).join('، ');
}

/** «البعيد» or «دورة المراجعة» day by day, until every page had its turn. */
function cycleParts(C: MemoryIndex, c: QuranConfig, st: QuranStatus, q: QuranDay, tk: string) {
  const L = farList(C, c, tk), out: Array<{ after: number; pages: number[] }> = [];
  const doneToday = !!q.g?.f, first = doneToday || q.rr ? 1 : 0;
  let last = st.fpp || 0;
  for (let seen = 0, day = first; L.length && seen < L.length; day++) {
    const F = farPages(C, c, tk, last), pages = F.pages.slice(0, L.length - seen);
    out.push({ after: day, pages });
    seen += pages.length;
    last = pages[pages.length - 1];
  }
  return out;
}

/** The smart review's pages on the days they fall due, no more than the cap a day. */
function smartParts(C: MemoryIndex, c: QuranConfig, tk: string) {
  const near = new Set(nearPages(C, c, tk));
  const due = C.mem.filter((p) => !near.has(p))
    .map((p) => ({ p, d: C.P[p].due ? Math.max(0, daysBetween(tk, C.P[p].due!)) : 0 }))
    .sort((a, b) => a.d - b.d || a.p - b.p);
  const out: Array<{ after: number; pages: number[] }> = [];
  let i = 0;
  for (let day = 0; day < SMART_DAYS && i < due.length; day++) {
    const pages: number[] = [];
    while (i < due.length && due[i].d <= day && pages.length < c.cap) pages.push(due[i++].p);
    if (pages.length) out.push({ after: day, pages });
  }
  return out;
}

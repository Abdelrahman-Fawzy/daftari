import { DHIKR_DEEDS, MARK_DEEDS } from './jannah-deeds';
import { AutoDeeds, JannahRecord, JannahTotals, RamadanDayInfo, RamadanDayRecord } from './jannah.models';

/** Pages × letters × 10: about 535 letters in a page, 10 rewards per letter. (old JQ_PG) */
export const QURAN_REWARD_PER_PAGE = 5350;

/** Empty totals (old J0). */
export const emptyTotals = (): JannahTotals => ({
  fast: 0, lamp: 0, qln: 0, qlb: 0, tree: 0, palm: 0, house: 0, palace: 0, kanz: 0, nuzul: 0,
  gate: 0, fruit: 0, star: 0, has: 0, say: 0, dar: 0, sea: 0, raq: 0, stg: 0, qh: 0, qp: 0,
});

/** Totals that are added up over many days (old JKEYS). `qlb` is not: it is the best level. */
export const SUM_KEYS: Array<keyof JannahTotals> = [
  'fast', 'lamp', 'qln', 'tree', 'palm', 'house', 'palace', 'kanz', 'nuzul', 'gate',
  'fruit', 'star', 'has', 'say', 'dar', 'sea', 'raq', 'stg', 'qh', 'qp',
];

/** Everything one day needs to compute its garden. */
export interface DayInputs {
  record: JannahRecord;
  auto: AutoDeeds;
  /** Ramadan day info, or null when the Ramadan section is off / unknown. */
  ramadan: RamadanDayInfo | null;
  /** The Ramadan day record "rd-<day>" ({} when none). */
  ramadanDay: RamadanDayRecord;
}

/** What one day planted (old jDay). Same rules as the old app, step by step. */
export function dayTotals({ record, auto: A, ramadan, ramadanDay: r }: DayInputs): JannahTotals {
  const c = record.c || {}, x = record.x || {}, T = emptyTotals();

  // Counted dhikr and ticked deeds
  DHIKR_DEEDS.forEach((D) => { const n = c[D.id] || 0; if (n) D.g(n, T); });
  MARK_DEEDS.forEach((D) => { if (x[D.id]) T[D.it]++; });

  // Counted from prayers and qiyam
  if (A.rwt >= 12) T.house++;
  T.nuzul += A.msj;
  if (A.brd) T.star++;
  if (A.qlp) { T.star += 1 + A.qlv; T.qln++; T.qlb = Math.max(T.qlb, A.qlv); }
  else if (x['qiyam']) T.star++;

  // Fasting (Ramadan, voluntary) and the last ten nights
  const n = ramadan?.dayN ?? 0;
  if (ramadan) {
    if (n && r.f === 'y') { T.fast++; T.star++; }
    if (n && n + 1 >= 21 && n + 1 <= ramadan.len && A.qlp) T.lamp++;
  }
  if (r.tf) T.star++;
  if (r.sw) T.star++;
  if (r.fs === true && !n) { T.fast++; if (!x['siyam']) T.gate++; }

  // Tasbeeh after prayer and Quran
  T.sea += A.azk;
  T.qp = A.qp;
  T.qh = A.qp * QURAN_REWARD_PER_PAGE;
  return T;
}

/** Adds up many days (old jSumT). */
export function sumTotals(days: JannahTotals[]): JannahTotals {
  const T = emptyTotals();
  days.forEach((t) => SUM_KEYS.forEach((x) => (T[x] += t[x])));
  return T;
}

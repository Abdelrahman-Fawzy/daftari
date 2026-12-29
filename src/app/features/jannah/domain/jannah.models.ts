/**
 * Shapes used by "ابني جنتك".
 * Saved data (same as the old app): one record per day under "j-2026-12-17":
 *   { c: { saw: 33, sub: 100, ... },   // dhikr counts
 *     x: { kursi: true, ... } }        // deeds done today
 */
export interface JannahRecord {
  c?: Record<string, number>;
  x?: Record<string, boolean>;
}

/** What the day (or a range of days) planted in the garden (old J0()). */
export interface JannahTotals {
  fast: number; lamp: number; qln: number; qlb: number;
  tree: number; palm: number; house: number; palace: number; kanz: number; nuzul: number;
  gate: number; fruit: number; star: number;
  has: number; say: number; dar: number; sea: number; raq: number; stg: number;
  qh: number; qp: number;
}

/** Things drawn in the garden (old JITEMS). */
export type GardenItem = 'tree' | 'palm' | 'house' | 'palace' | 'kanz' | 'nuzul' | 'gate' | 'fruit' | 'lamp' | 'star';

/** A counted dhikr (old JC entry). `g` adds its reward for `n` times to the totals. */
export interface DhikrDeed {
  id: string;
  /** Full text */
  n: string;
  /** Short text shown instead of `n` when it is long */
  sh?: string;
  /** Reward line */
  rw: string;
  /** Hadith id when different from `id` */
  s?: string;
  st?: number[];
  g: (n: number, T: JannahTotals) => void;
}

/** A deed you tick once a day (old JX entry). `it` is what it adds to the garden. */
export interface MarkDeed {
  id: string;
  n: string;
  rw: string;
  it: 'star' | 'gate' | 'fruit' | 'house';
  s?: string;
  /** Text to say, shown under the button */
  tx?: string;
}

/** Deeds counted from the other sections (old jAuto()). */
export interface AutoDeeds {
  /** Sunnah rak'as prayed (out of 12) */
  rwt: number;
  /** Prayers in the mosque */
  msj: number;
  /** Fajr and Asr both prayed */
  brd: boolean;
  /** Prayers followed by tasbeeh */
  azk: number;
  /** Prayed qiyam / ayat read in qiyam / qiyam level (0-3) */
  qlp: boolean;
  qla: number;
  qlv: number;
  /** Quran pages read */
  qp: number;
}

/** What the Ramadan section tells about one day (for fasting and the last ten nights). */
export interface RamadanDayInfo {
  /** Day number in Ramadan (1..len), 0 when outside Ramadan */
  dayN: number;
  len: number;
}

/** The fasting fields of the Ramadan day record "rd-<day>" that this section reads. */
export interface RamadanDayRecord {
  f?: string;
  tf?: unknown;
  sw?: unknown;
  fs?: unknown;
}

export type JannahView = 'd' | 'm' | 'a';

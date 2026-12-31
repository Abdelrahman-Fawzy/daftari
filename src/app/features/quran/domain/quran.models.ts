/**
 * Quran section: saved data shapes and fixed lists (same keys and fields as the old app).
 *
 * Storage:
 *   "qp-<juz>"  { p: { <page>: PageRecord } }   pages of one juz (1..30)
 *   "q-cfg"     QuranConfig (+ since)            the user's choices, null until set up
 *   "q-st"      QuranStatus                      khatma / cycle positions
 *   "d-<day>".q QuranDay                         what was done on that day
 */

export type Rating = 1 | 2 | 3;

/** One mushaf page. s: 0 not memorized, 1 learning, 2 memorized. */
export interface PageRecord {
  s?: number;
  /** day it was memorized (empty when marked as already known) */
  m?: string;
  /** last review day */
  l?: string;
  /** review interval in days and the next due day */
  iv?: number;
  due?: string;
  /** last rating */
  r?: number;
  ok?: number;
  bad?: number;
  miss?: number;
  /** lines learned so far (15 = whole page) */
  ln?: number;
  note?: string;
}

export type ReviewSystem = 'tri' | 'srs' | 'cycle' | 'khatm';
export type Direction = 'back' | 'fwd' | 'none';
export type KhatmaSplit = 'auto' | 'sahaba' | 'juz' | 'pages';

/**
 * How the review khatma is read: div = split over days, slide = moving window of juz,
 * ends = a part from the start and a part from the end each day, fix = split over days plus
 * one juz repeated for some days.
 */
export type KhatmaType = 'div' | 'slide' | 'ends' | 'fix';

export interface QuranConfig {
  since: string;
  mode: 'hifz' | 'khatim';
  dir: Direction;
  /** new lines a day */
  amt: number;
  sys: ReviewSystem;
  near: number;
  far: number;
  cap: number;
  cyc: number;
  /** review khatma: days, split, type (see KhatmaType), juz a day, reversed */
  kd: number;
  km: KhatmaSplit;
  kt: KhatmaType;
  kw: number;
  /** kt 'fix': days the strengthening juz stays before the next one */
  kf: number;
  kr: number;
  /** tilawa khatma on/off, days, split, linked habit id */
  tl: number;
  td: number;
  tm: KhatmaSplit;
  hab: string;
  /** weak pages a day, random recitation pages a day */
  wk: number;
  rt: number;
}

/** A running khatma ("kh" review, "t" tilawa). */
export interface KhatmaProgress {
  /** start day of the current round */
  s?: string;
  /** indexes of the done days in this round */
  dn?: number[];
  /** older saves kept the count of done days instead of dn */
  pos?: number;
  /** rest days (not counted) */
  rest?: string[];
  /** finished khatmas and their days */
  n?: number;
  h?: string[];
  /** tilawa: the page the user stopped at */
  pg?: number;
  /** the round before this one, kept so its missed wirds can still be marked */
  pv?: KhatmaRound;
  /** 1 = the user started this round (a finished khatma does not start the next one by itself) */
  go?: number;
  /** [first, last] days with no khatma running */
  off?: Array<[string, string]>;
}

/** A round whose days have passed: the day of each wird, and the done ones. */
export interface KhatmaRound {
  d: string[];
  dn: number[];
}

export interface QuranStatus {
  kh?: KhatmaProgress;
  t?: KhatmaProgress;
  /** far / cycle review: last reviewed page, finished cycles and their days */
  fpp?: number;
  fcn?: number;
  fch?: string[];
  /** where the next new memorization starts */
  cur?: { p: number; l: number } | null;
  /** surahs whose end was marked without their beginning, and the user said they know it */
  tails?: number[];
  /** migration flag (migRsp) */
  rsp?: number;
}

export type GroupId = 'q' | 'f' | 's' | 'k' | 'r' | 'w';

/** What "undo" of a review group needs to put back (old q.gu). */
export interface GroupSnapshot {
  p: Record<string, PageRecord | null>;
  kh?: KhatmaProgress;
  st?: Pick<QuranStatus, 'fpp' | 'fcn' | 'fch'>;
}

/** The day's Quran record (day field "q"). */
export interface QuranDay {
  /** new lines memorized */
  nw?: number;
  /** rest from new / rest from review */
  rn?: number;
  rr?: number;
  /** done review groups and the pages they had */
  g?: { q?: number[]; f?: number[]; s?: number[]; w?: number[]; r?: number[]; k?: { i: number; p: number[] } };
  /** pages reviewed today and their rating */
  rv?: Record<string, number>;
  /** undo data: by group, or "m<index>" for a missed wird made up today */
  gu?: Partial<Record<GroupId | `m${number}`, GroupSnapshot>>;
  /** pages read in a nafl prayer */
  pr?: number[];
  /** tilawa wird indexes done today / missed ones made up today */
  td?: number[];
  tmk?: number[];
  /** missed review-khatma wirds made up today */
  mk?: number[];
}

/** All page records in one place (old qrC()). */
export interface MemoryIndex {
  P: Record<number, PageRecord>;
  /** memorized pages, sorted */
  mem: number[];
  memSet: Set<number>;
  /** pages being learned */
  lrn: number[];
}

/** Rating names (old QRT). */
export const RATING_NAMES: Record<number, string> = { 1: 'متقنة', 2: 'فيها غلطات', 3: 'نسيتها' };

/** Review systems: [name, description] (old QSYS). */
export const REVIEW_SYSTEMS: Record<ReviewSystem, [string, string]> = {
  tri: ['الجديد والقريب والبعيد', 'كل يوم: الجديد، وآخر صفحات حفظتها، وجزء من المحفوظ القديم بالدور. طريقة حلقات التحفيظ.'],
  srs: ['المراجعة الذكية', 'كل صفحة ليها ميعاد على حسب إتقانك: المتقنة ميعادها بيبعد، واللي نسيتها بترجع بكرة.'],
  cycle: ['دورة ثابتة', 'محفوظك كله يتراجع كل عدد أيام تختاره، مقسوم بالتساوي، ومعاه القريب كل يوم.'],
  khatm: ['ختمة مراجعة (للخاتمين)', 'المصحف كله كل عدد أيام تختاره، ومعاه تثبيت الصفحات الضعيفة.'],
};

/** Day choices in the khatma selects (old QKD). */
export const KHATMA_DAY_CHOICES = [3, 5, 6, 7, 10, 14, 15, 20, 30];

/** New-memorization amounts in lines (old QAMT). */
export const NEW_AMOUNTS: Array<[number, string]> = [
  [3, '٣ سطور'], [5, '٥ سطور'], [8, 'نص وش (٨ سطور)'], [15, 'وش (صفحة)'],
  [23, 'وش ونص'], [30, 'وشين'], [45, '٣ أوجه'], [60, '٤ أوجه'],
];

/** Khatma split names (old QKM). */
export const SPLIT_NAMES: Record<KhatmaSplit, string> = {
  auto: 'تلقائي',
  sahaba: 'تحزيب الصحابة «فمي بشوق» (٧ أيام)',
  juz: 'بالأجزاء',
  pages: 'صفحات متساوية',
};

/** Defaults (old QDEF). */
export const DEFAULT_CONFIG: Omit<QuranConfig, 'since' | 'mode'> = {
  dir: 'back', amt: 8, sys: 'tri', near: 7, far: 5, cap: 20, cyc: 7, kd: 7, km: 'auto',
  tl: 1, td: 30, tm: 'auto', hab: '', wk: 5, kt: 'div', kw: 4, kf: 7, kr: 0, rt: 0,
};

/** Old qcfg(): the saved choices over the defaults, or null before setup. */
export function readConfig(saved: Partial<QuranConfig> | undefined): QuranConfig | null {
  if (!saved || !saved.since) return null;
  const mode = saved.dir === 'none' && saved.sys === 'khatm' ? 'khatim' : 'hifz';
  return { ...DEFAULT_CONFIG, mode, ...saved } as QuranConfig;
}

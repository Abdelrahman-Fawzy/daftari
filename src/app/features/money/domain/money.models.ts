/**
 * Saved money records. Same keys and fields as the old app:
 *   x-<id>  transaction       fx-<id> fixed income/expense   gm-<id> جمعية
 *   sv-<id> saving goal       db-<id> debt                   mcfg    settings   zk  zakat
 */

/** 'save' = money put aside for a saving goal. */
export type TxType = 'in' | 'out' | 'save';

export interface Transaction {
  k: string;
  t?: number;
  type: TxType;
  amt: number;
  cat?: string;
  note?: string;
  /** Day key "2026-12-17". */
  date: string;
  /** 1 = fixed item, جمعية or zakat: not counted in the daily spending. */
  fix?: number;
  /** Saving goal key (type 'save'). */
  g?: string;
}

/** Month key "2026-12" -> key of the transaction that paid it. */
export type PaidMap = Record<string, string>;

export interface FixedItem {
  k: string;
  name: string;
  amt: number;
  type: 'in' | 'out';
  cat: string;
  day: number;
  paid?: PaidMap;
  t: number;
}

export interface Gameya {
  k: string;
  name: string;
  amt: number;
  /** Number of months. */
  n: number;
  /** The month number the user collects. */
  turn: number;
  /** Month key it started. */
  start: string;
  paid?: PaidMap;
  /** Key of the income transaction when collected. */
  got?: string;
  t: number;
}

export interface SavingGoal {
  k: string;
  name: string;
  target: number;
  /** Month key "2027-06" or ''. */
  due: string;
  t: number;
}

export interface Debt {
  k: string;
  who: string;
  amt: number;
  /** 'me' = they owe me, 'on' = I owe them. */
  dir: 'me' | 'on';
  due: string;
  note: string;
  paid: number;
  done?: boolean;
  t: number;
}

export interface MoneyConfig {
  /** Sadaqa goal, % of income. */
  sad: number;
  /** Monthly budget per category. */
  bud: Record<string, number>;
  /** "هتصرف كام الشهر ده؟" per month key. A month without its own amount uses the last one before it; 0 = turned off. */
  sp?: Record<string, number>;
}

export interface HijriDate {
  y: number;
  m: number;
  d: number;
}

export interface ZakatAsset {
  name: string;
  val: number;
  use: 'own' | 'trade';
}

export interface ZakatRecord {
  cash: number;
  gold: number;
  gold24: number;
  p21: number;
  p24: number;
  recv: number;
  debt: number;
  /** Old format: day key of the hawl start. Replaced by hawlH. */
  hawl: string;
  hawlH?: HijriDate;
  assets: ZakatAsset[];
}

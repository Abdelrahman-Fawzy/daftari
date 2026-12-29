/**
 * Saved records of the Ramadan section (same keys and fields as the old app).
 *
 *   rd-2026-12-17  RamadanDay     one day (fasting, khatma pages, charity ...)
 *   rm-1448        RamadanGoals   the goals of one Ramadan (by Hijri year, "rm-T" in test mode)
 *   rm-cfg         RamadanConfig  test mode and the start-day adjustment
 */

/** One day's Ramadan record ("rd-" + day key). Other sections keep `ex`/`fs` here too. */
export interface RamadanDay {
  k?: string;
  /** Fasting: 'y' fasted, 'x' broke it with an excuse (owed later). */
  f?: 'y' | 'x';
  /** Khatma pages read that day, and which "after prayer" chips were ticked. */
  pg?: number;
  wp?: Record<string, boolean>;
  /** Iftar given to fasting people (count) and charity (pounds). */
  tf?: number;
  sd?: number;
  /** Laylat al-Qadr dua, i'tikaf, back to the habit, Shawwal fast, make-up fast, taraweeh in the mosque, umrah. */
  lq?: boolean;
  it?: boolean;
  sl?: boolean;
  sw?: boolean;
  qd?: boolean;
  trm?: boolean;
  um?: boolean;
  /** Owned by other sections (female excuse, voluntary fast). */
  ex?: boolean;
  fs?: boolean;
}

export interface RamadanFitr {
  n?: number;
  amt?: number;
  paid?: boolean;
}

/** Goals of one Ramadan ("rm-" + Hijri year). */
export interface RamadanGoals {
  k?: string;
  kh?: number;
  qlv?: number;
  tft?: number;
  sdt?: number;
  hb?: string;
  fitr?: RamadanFitr;
}

/** "rm-cfg". `test` is 'pre' | 'post' | a day number; `len`+`y` fix the month length for one year. */
export interface RamadanConfig {
  k?: string;
  test?: string;
  adj?: number;
  len?: number;
  y?: number | 'T';
}

export type RamadanPhase = 'ram' | 'pre' | 'post' | 'off';

/** The old rmInfo() result: where today is relative to this year's Ramadan. */
export interface RamadanInfo {
  /** Hijri year, or 'T' in test mode. */
  y: number | 'T';
  start: string;
  len: number;
  test?: string;
  end: string;
  /** Eid al-Fitr (the day after the last day). */
  eid: string;
  /** Today's Ramadan day number (0 outside Ramadan). */
  dayN: number;
  /** Days from today to the first day (negative after it started). */
  toStart: number;
  /** Day number in Shawwal after Eid (1..29), 0 otherwise. */
  shw: number;
  phase: RamadanPhase;
}

/** Reads a day's record; lets the pure functions below stay storage-free. */
export type DayReader = (dayKey: string) => RamadanDay;

/** Qiyam of one night (the old qlGet result). */
export interface QiyamNight {
  /** Ayat recited, rak'at, "not heedless" ... */
  a: number;
  r: number;
  w: boolean;
  /** Prayed at all. */
  p: boolean;
  /** Level 0-3 (QLV). */
  lv: number;
}

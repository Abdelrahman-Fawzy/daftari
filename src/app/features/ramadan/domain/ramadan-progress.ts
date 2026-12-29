import { addDays, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { percent } from '../../../core/utils/number.utils';
import { MUSHAF_PAGES, SURAH_END_PAGE, SURAH_NAMES, SURAH_START_PAGE } from '../../../shared/data/quran.data';
import { nightEveKey, ramadanDayNumber, ramadanDays } from './ramadan-calendar';
import { DayReader, QiyamNight, RamadanGoals, RamadanInfo } from './ramadan.models';

/* ---------- khatma ---------- */

export interface KhatmaProgress {
  /** Number of khatmas aimed for, and their total pages. */
  kh: number;
  tot: number;
  /** Today's target, and about how much after each prayer. */
  tgt: number;
  per: number;
  today: number;
  done: number;
  /** Mushaf page reached, which khatma it is in, chips ticked today. */
  pos: number;
  khN: number;
  wp: Record<string, boolean>;
  pct: number;
}

/**
 * Today's khatma target: what is left divided by the days left,
 * so a late day makes the next ones a bit bigger. Old: rmKh
 */
export function khatmaProgress(R: RamadanInfo, k: string, goals: RamadanGoals, rd: DayReader): KhatmaProgress {
  const kh = goals.kh || 1, tot = MUSHAF_PAGES * kh, ds = ramadanDays(R), dn = ramadanDayNumber(R, k) || 1;
  const before = ds.slice(0, dn - 1).reduce((s, x) => s + (rd(x).pg || 0), 0);
  const today = rd(k).pg || 0;
  const left = Math.max(0, tot - before), daysLeft = R.len - dn + 1;
  const tgt = Math.ceil(left / daysLeft), per = Math.ceil(tgt / 5), done = before + today;
  const pos = done % MUSHAF_PAGES || (done ? MUSHAF_PAGES : 0);
  const khN = Math.min(kh, Math.floor(Math.max(0, done - 1) / MUSHAF_PAGES) + 1);
  return { kh, tot, tgt, per, today, done, pos, khN, wp: rd(k).wp || {}, pct: percent(done, tot) };
}

/** Surah names on a mushaf page, e.g. "البقرة". Old: qrPN(qrSur(p)) */
export function surahsOnPage(p: number): string {
  const out: string[] = [];
  for (let i = 0; i < 114; i++) {
    if (SURAH_START_PAGE[i] > p) break;
    if (SURAH_END_PAGE[i] >= p || SURAH_START_PAGE[i] === p) out.push(SURAH_NAMES[i]);
  }
  return out.join('، ');
}

/* ---------- make-up fasts and Shawwal ---------- */

export interface QadaProgress { owed: number; made: number; left: number; }

/**
 * Days broken with an excuse in Ramadan, and make-up fasts after it. Old: rmQada
 * `madeDays` = day keys of all "rd-" records that have qd.
 */
export function qadaProgress(R: RamadanInfo, rd: DayReader, madeDays: string[]): QadaProgress {
  const owed = ramadanDays(R).filter((k) => rd(k).f === 'x').length;
  const made = madeDays.filter((k) => k > R.end).length;
  return { owed, made, left: Math.max(0, owed - made) };
}

export interface ShawwalProgress { n: number; can: boolean; isEid: boolean; }

/** The six days of Shawwal fasted so far. Old: rmShw */
export function shawwalProgress(R: RamadanInfo, rd: DayReader, tk: string): ShawwalProgress {
  const ds: string[] = [];
  for (let i = 1; i < 29; i++) {
    const k = toDayKey(addDays(fromDayKey(R.eid), i));
    if (k > tk) break;
    ds.push(k);
  }
  const n = ds.filter((k) => rd(k).sw).length + (rd(tk).sw && !ds.includes(tk) ? 1 : 0);
  return { n, can: R.shw > 0, isEid: tk === R.eid };
}

/* ---------- habit to quit ---------- */

/** Current and best run of days without the habit. Part of old rmHabitCard / rmStats. */
export function habitStreak(R: RamadanInfo, rd: DayReader, tk: string): { cur: number; best: number } {
  let cur = 0, best = 0;
  ramadanDays(R).filter((x) => x <= tk).forEach((x) => {
    if (rd(x).sl) cur = 0;
    else { cur++; best = Math.max(best, cur); }
  });
  return { cur, best };
}

/* ---------- summary ---------- */

export interface RamadanStats {
  fast: number; len: number; pg: number; kh: number;
  qn: number; qa: number; ten: number; sd: number; tf: number;
  um: boolean; hb?: string; hbBest: number;
}

/** Totals for "رمضانك" and the shared image. Old: rmStats */
export function ramadanStats(
  R: RamadanInfo, goals: RamadanGoals, rd: DayReader, qiyam: (nightKey: string) => QiyamNight, tk: string,
): RamadanStats {
  const ds = ramadanDays(R).filter((x) => x <= tk);
  const pg = ds.reduce((s, x) => s + (rd(x).pg || 0), 0);
  const nights: Array<{ i: number; g: QiyamNight }> = [];
  for (let i = 1; i <= R.len; i++) {
    const e = nightEveKey(R, i);
    if (e <= tk) nights.push({ i, g: qiyam(e) });
  }
  return {
    fast: ds.filter((x) => rd(x).f === 'y').length,
    len: R.len,
    pg,
    kh: Math.floor(pg / MUSHAF_PAGES),
    qn: nights.filter((x) => x.g.p).length,
    qa: nights.reduce((s, x) => s + x.g.a, 0),
    ten: nights.filter((x) => x.i >= 21 && x.g.p).length,
    sd: ds.reduce((s, x) => s + (rd(x).sd || 0), 0),
    tf: ds.reduce((s, x) => s + (rd(x).tf || 0), 0),
    um: ds.some((x) => rd(x).um),
    hb: goals.hb,
    hbBest: habitStreak(R, rd, tk).best,
  };
}

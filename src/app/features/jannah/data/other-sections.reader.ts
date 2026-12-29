import { Injectable, inject } from '@angular/core';
import { DayRecordRepository } from '../../../core/day/day-record.repository';
import { SettingsService } from '../../../core/settings/settings.service';
import { StorageService } from '../../../core/storage/storage.service';
import { addDays, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { JUZ_START_PAGE, LINES_PER_PAGE, MUSHAF_PAGES, SURAH_START_PAGE } from '../../../shared/data/quran.data';
import { AutoDeeds, RamadanDayInfo, RamadanDayRecord } from '../domain/jannah.models';

/**
 * Read-only access to what OTHER sections saved (prayers, qiyam, Quran, Ramadan),
 * so the garden can count them by itself (old jAuto and the Ramadan part of jDay).
 * Nothing here writes.
 */

const PRAYERS = ['f', 'z', 'a', 'm', 'i'];

/** Sunnah rak'as of each sunnah id (old SNL: fb 2, zb 4, za 2, ma 2, ia 2 = 12). TODO(api): use prayer.api.ts */
const SUNNAH_RAKAS: Record<string, number> = { fb: 2, zb: 4, za: 2, ma: 2, ia: 2 };

/** Khatma division of the Quran settings (old QDEF.td / QDEF.tm defaults and QSAH). TODO(api): use quran.api.ts */
const QURAN_DEFAULT_DAYS = 30;
const QURAN_DEFAULT_DIVISION = 'auto';
const SAHABA_SURAHS = [0, 4, 9, 16, 25, 36, 49]; // فمي بشوق

/** Days between two day keys (old qlDays). */
const daysBetween = (a: string, b: string) => Math.round((fromDayKey(b).getTime() - fromDayKey(a).getTime()) / 864e5);

let hijriParts: Intl.DateTimeFormat | null = null;
try {
  hijriParts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' });
} catch { /* no Hijri calendar in this browser */ }

/** Hijri {y, m, d} of a date (old hijP). */
function hijri(d: Date): { y: number; m: number; d: number } | null {
  if (!hijriParts) return null;
  const o: Record<string, number> = {};
  hijriParts.formatToParts(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12)).forEach((p) => {
    if (p.type !== 'literal') o[p.type] = parseInt(p.value);
  });
  return { y: o['year'], m: o['month'], d: o['day'] };
}

/** Old qrDiv(N, m): the page ranges of an N-day khatma. */
function khatmaParts(N: number, m: string): Array<[number, number]> {
  N = Math.max(1, Math.min(120, N | 0));
  const a: Array<[number, number]> = [];
  const QSP = SURAH_START_PAGE, QJP = JUZ_START_PAGE, QN = MUSHAF_PAGES;
  if ((m === 'sahaba' || m === 'auto') && N === 7)
    SAHABA_SURAHS.forEach((s, i) => a.push([QSP[s], i < 6 ? QSP[SAHABA_SURAHS[i + 1]] - 1 : QN]));
  else if ((m === 'juz' || m === 'auto') && 30 % N === 0) {
    const g = 30 / N;
    for (let i = 0; i < N; i++) a.push([QJP[i * g], i < N - 1 ? QJP[(i + 1) * g] - 1 : QN]);
  } else for (let i = 0; i < N; i++) a.push([1 + Math.round((i * QN) / N), Math.round(((i + 1) * QN) / N)]);
  return a;
}

@Injectable({ providedIn: 'root' })
export class OtherSectionsReader {
  private readonly storage = inject(StorageService);
  private readonly days = inject(DayRecordRepository);
  private readonly settings = inject(SettingsService);

  /** Deeds counted from prayers, qiyam and Quran on one day (old jAuto). */
  autoDeeds(k: string): AutoDeeds {
    const d = this.days.get(k);
    const p = d.p || {};
    const qiyam = this.settings.isSectionOn('qiyam') ? this.qiyam(k) : { p: false, a: 0, lv: 0 };
    return {
      rwt: Object.keys(SUNNAH_RAKAS).reduce((t, id) => t + (d['s']?.[id] ? SUNNAH_RAKAS[id] : 0), 0),
      msj: PRAYERS.filter((x) => this.settings.isMale() && !!(p[x] && d['m'] && d['m'][x])).length,
      brd: !!(p['f'] && p['a']),
      azk: PRAYERS.filter((x) => p[x] && (d['az'] || {})[x]).length,
      qlp: qiyam.p,
      qla: qiyam.a,
      qlv: qiyam.lv,
      qp: this.settings.isSectionOn('quran') ? this.quranPages(k) : 0,
    };
  }

  /** Old qlGet(k): did the user pray qiyam, how many ayat, which level. TODO(api): use qiyam.api.ts */
  private qiyam(k: string): { p: boolean; a: number; lv: number } {
    const d = this.days.get(k);
    const a: number = (d['ql'] || {}).a || 0, r: number = (d['nr'] || {}).q || 0;
    const lv = a >= 1000 ? 3 : a >= 100 ? 2 : a >= 10 ? 1 : 0;
    return { p: !!(d['n'] || {}).q || a > 0 || r > 0, a, lv };
  }

  /** Old jQPages(k): pages reviewed + new lines / 15 + khatma parts read. TODO(api): use quran.api.ts */
  private quranPages(k: string): number {
    try {
      const q = this.days.get(k)['q'] || {};
      let pages = Object.keys(q.rv || {}).length + (q.nw || 0) / LINES_PER_PAGE;
      const c = this.storage.get<Record<string, any>>('q-cfg');
      if (c && c['since'] && q.td && q.td.length) {
        const parts = khatmaParts(c['td'] ?? QURAN_DEFAULT_DAYS, c['tm'] ?? QURAN_DEFAULT_DIVISION);
        (q.td as number[]).forEach((i) => { const r = parts[i]; if (r) pages += r[1] - r[0] + 1; });
      }
      return Math.round(pages);
    } catch {
      return 0;
    }
  }

  /** Ramadan day number of day k, or null when the Ramadan section is off or unknown. */
  ramadanDay(k: string): RamadanDayInfo | null {
    if (!this.settings.isSectionOn('ramadan')) return null;
    const R = this.ramadanDates();
    if (!R) return null;
    const n = daysBetween(R.start, k) + 1;
    return { dayN: n >= 1 && n <= R.len ? n : 0, len: R.len };
  }

  /** The Ramadan day record "rd-<day>" (fasting). TODO(api): use ramadan.api.ts */
  ramadanRecord(k: string): RamadanDayRecord {
    return this.storage.get<RamadanDayRecord>('rd-' + k) || {};
  }

  /**
   * Start and length of this year's Ramadan (the date part of old rmInfo()).
   * TODO(api): use ramadan.api.ts when the Ramadan section exports it.
   */
  private ramadanDates(): { start: string; len: number } | null {
    const c = this.storage.get<Record<string, any>>('rm-cfg') || {};
    // Same cache as the old rmInfo: recompute only when the day or the settings change.
    const sig = toDayKey(new Date()) + JSON.stringify(c);
    if (this.ramadanCache?.sig !== sig) this.ramadanCache = { sig, v: this.findRamadan(c) };
    return this.ramadanCache.v;
  }

  private ramadanCache: { sig: string; v: { start: string; len: number } | null } | null = null;

  private findRamadan(c: Record<string, any>): { start: string; len: number } | null {
    const today = new Date();
    if (c['test']) {
      const T = c['test'];
      const st = T === 'pre' ? addDays(today, 12) : T === 'post' ? addDays(today, -35) : addDays(today, -(parseInt(T) - 1));
      return { start: toDayKey(st), len: 30 };
    }
    const h = hijri(today);
    if (!h) return null;
    const tgtY = h.y, back = h.m >= 9;
    let st: Date | null = null;
    for (let i = 0; i < 400; i++) {
      const d = addDays(today, back ? -i : i), p = hijri(d)!;
      if (p.y === tgtY && p.m === 9 && p.d === 1) { st = d; break; }
    }
    if (!st) return null;
    let len = 0;
    while (len < 31) { const p = hijri(addDays(st, len))!; if (p.m !== 9) break; len++; }
    st = addDays(st, c['adj'] || 0);
    if (c['len'] && c['y'] === tgtY) len = c['len'];
    return { start: toDayKey(st), len };
  }
}

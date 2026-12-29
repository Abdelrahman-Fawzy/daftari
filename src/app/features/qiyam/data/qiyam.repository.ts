import { Injectable, inject } from '@angular/core';
import { DayRecord, DayRecordRepository } from '../../../core/day/day-record.repository';
import { StorageService } from '../../../core/storage/storage.service';
import { ToastService } from '../../../core/ui/toast.service';
import { addDays, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
// TODO(api): use prayer.api.ts once it exists (the porting guide points to these files).
import { PrayerLocationService } from '../../prayer/data/prayer-location.service';
import { stepRakahs } from '../../prayer/domain/prayer.rules';
import { calcPrayerTimes, formatClock } from '../../prayer/domain/prayer-times';
import { LEVELS, QiyamNight, QiyamRun, currentRun, nightFromRecord, nightMinutes } from '../domain/qiyam';

/** Reads and saves qiyam inside the day records. */
@Injectable({ providedIn: 'root' })
export class QiyamRepository {
  private readonly days = inject(DayRecordRepository);
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);
  private readonly location = inject(PrayerLocationService);

  /** Old: qlGet */
  night(nk: string): QiyamNight {
    return nightFromRecord(this.days.get(nk));
  }

  /** Old: qlRun */
  run(): QiyamRun {
    const now = new Date();
    return currentRun((k) => this.night(k).p, (i) => toDayKey(addDays(now, -i)));
  }

  /** Maghrib of the night's day, start of the last third, next fajr (formatted). Old: qlTimes */
  times(nk: string) {
    const d = fromDayKey(nk), loc = this.location.location();
    const t = nightMinutes(calcPrayerTimes(d, loc).m, calcPrayerTimes(addDays(d, 1), loc).f);
    return { mid: formatClock(t.mid, d), third: formatClock(t.third, d), fajr: formatClock(t.fajr, d) };
  }

  /** Is it before maghrib now? (then "today" means last night). */
  beforeMaghribNow(): boolean {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes() < calcPrayerTimes(now, this.location.location()).m;
  }

  /* ---------- changes ---------- */

  /** Set the verses typed in the box (max 100000). */
  setAyat(nk: string, a: number): void {
    this.save(nk, (x) => { x['ql'].a = Math.min(1e5, a); });
  }

  /** Add verses (chips, range, plan). */
  addAyat(nk: string, n: number): void {
    this.save(nk, (x) => { x['ql'].a = (x['ql'].a || 0) + n; }, 'اتضافت ' + arNum(n) + ' آية');
  }

  /** More or fewer rakaat, two at a time. */
  addRakaat(nk: string, n: 1 | -1): void {
    this.save(nk, (x) => { x['nr'].q = stepRakahs('q', x['nr'].q || 0, n); });
  }

  /** Old: the qlw action (does not touch ql). */
  toggleWitr(nk: string): void {
    this.updateDay(nk, (x) => { x['n'] = { ...(x['n'] || {}) }; x['n'].w = !x['n'].w; });
  }

  /** Old: the qlclr action, with undo. */
  clear(nk: string): void {
    const old = this.days.get(nk);
    this.updateDay(nk, (x) => { x['n'] = { ...(x['n'] || {}) }; delete x['ql']; x['nr'].q = 0; x['n'].q = false; });
    this.toast.show('اتمسح قيام الليلة دي', () => this.storage.put('d-' + nk, old));
  }

  /** Change a night, then mark it as prayed (or not) and congratulate on a new level. Old: qlSave */
  private save(nk: string, fn: (x: DayRecord) => void, toastText?: string): void {
    const lv0 = this.night(nk).lv;
    this.updateDay(nk, (x) => {
      x['n'] = { ...(x['n'] || {}) };
      x['ql'] = { ...(x['ql'] || {}) };
      fn(x);
      // Back to nothing (e.g. two rakaat added by mistake) = the night is not prayed any more.
      x['n'].q = (x['ql'].a || 0) > 0 || (x['nr'].q || 0) > 0;
    });
    const g = this.night(nk);
    if (g.lv > lv0) this.toast.show(`اتكتبت ${LEVELS[g.lv][0]} إن شاء الله`);
    else if (toastText) this.toast.show(toastText);
  }

  /** Old: pUpd. Makes sure the prayer-quality fields exist, like the old app saved them. */
  private updateDay(k: string, fn: (x: DayRecord) => void): void {
    this.days.update(k, (x) => {
      for (const f of ['tm', 'az', 'tk', 'kh', 'jm', 'qd', 'nr']) x[f] = { ...(x[f] || {}) };
      fn(x);
    });
  }
}

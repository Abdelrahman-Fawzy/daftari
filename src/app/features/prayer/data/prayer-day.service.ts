import { Injectable, inject } from '@angular/core';
import { DayRecordRepository } from '../../../core/day/day-record.repository';
import { SettingsService } from '../../../core/settings/settings.service';
import { StorageService } from '../../../core/storage/storage.service';
import { ToastService } from '../../../core/ui/toast.service';
import { todayKey } from '../../../core/utils/date.utils';
import { calcPrayerTimes } from '../domain/prayer-times';
import {
  PrayerDay, PrayerId, autoTiming, cyclePrayer, inMosque, nextTiming, prayedCount, stepRakahs, toggleMosque, toggleNafl, togglePrayer,
  toggleSunnah, withPrayerMaps, withQualityMaps,
} from '../domain/prayer.rules';
import { PrayerHistoryService } from './prayer-history.service';
import { PrayerLocationService } from './prayer-location.service';
import { QadaService } from './qada.service';

/** A day's extra record "rd-<day>" (shared with رمضان). `ex` = the woman is excused that day. */
interface DayExtraRecord { ex?: boolean; [field: string]: unknown; }

/** Everything the user taps on a day's prayers (old pEvent + toggleP/M/S/N + cycleP + g58Event 'pex'). */
@Injectable({ providedIn: 'root' })
export class PrayerDayService {
  private readonly days = inject(DayRecordRepository);
  private readonly storage = inject(StorageService);
  private readonly settings = inject(SettingsService);
  private readonly toast = inject(ToastService);
  private readonly history = inject(PrayerHistoryService);
  private readonly location = inject(PrayerLocationService);
  private readonly qada = inject(QadaService);

  /** Old: dayDoc(k), with the prayer fields typed. */
  get(k: string): PrayerDay {
    return this.days.get(k) as unknown as PrayerDay;
  }

  private change(k: string, fn: (x: PrayerDay) => void): void {
    this.days.update(k, (d) => fn(withPrayerMaps(d as unknown as PrayerDay)));
  }

  /** Old: pUpd. */
  private changeQuality(k: string, fn: (x: Required<PrayerDay>) => void): void {
    this.days.update(k, (d) => fn(withQualityMaps(d as unknown as PrayerDay)));
  }

  /** Old: pRecWrap. Shows "رقم قياسي جديد" when a change beats a streak record. */
  private withRecordToast(fn: () => void): void {
    const msg = this.history.checkRecord(fn);
    if (msg) this.toast.show(msg);
  }

  /** Old: data-a="p". Ticking a prayer today also guesses its timing from the clock. */
  togglePrayer(k: string, p: PrayerId): void {
    this.withRecordToast(() => {
      const was = !!this.get(k).p?.[p];
      this.change(k, (x) => togglePrayer(x, p));
      if (!was && k === todayKey()) {
        const now = new Date();
        const tm = autoTiming(p, calcPrayerTimes(now, this.location.location()), now.getHours() * 60 + now.getMinutes());
        if (tm) this.changeQuality(k, (x) => { x.tm[p] = tm; });
      }
    });
  }

  /** Old: data-a="m" (day card) and data-a="pk" (month grid: cycle). In the mosque means early. */
  toggleMosque(k: string, p: PrayerId, cycle = false): void {
    this.withRecordToast(() => {
      const male = this.settings.isMale();
      this.change(k, (x) => (cycle ? cyclePrayer(x, p) : toggleMosque(x, p, male)));
      const x = this.get(k);
      if (inMosque(x, p, male) && x.tm?.[p] !== 'early') this.changeQuality(k, (y) => { y.tm[p] = 'early'; });
    });
  }

  /** Old: data-a="s" / "sk" */
  toggleSunnah(k: string, id: string): void {
    this.change(k, (x) => toggleSunnah(x, id));
  }

  /** Old: data-a="n" / "nk" */
  toggleNafl(k: string, id: string): void {
    this.change(k, (x) => toggleNafl(x, id));
  }

  /** Old: data-a="ptm": not set → early → on time → late → qada → not set. */
  cycleTiming(k: string, p: PrayerId): void {
    this.changeQuality(k, (x) => {
      const t = nextTiming(x.tm[p]);
      if (t) x.tm[p] = t; else delete x.tm[p];
    });
  }

  /** Old: data-a="paz" / "ptk" */
  toggleQuality(k: string, p: PrayerId, field: 'az' | 'tk'): void {
    this.changeQuality(k, (x) => { x[field][p] = !x[field][p]; });
  }

  /** Old: data-a="pkh": 0 → 1 → 2 → 3 stars → 0. */
  cycleKhushu(k: string, p: PrayerId): void {
    this.changeQuality(k, (x) => { x.kh[p] = ((x.kh[p] || 0) + 1) % 4; });
  }

  /** Old: data-a="pjm" */
  toggleJumuah(k: string, id: string): void {
    this.changeQuality(k, (x) => { x.jm[id] = !x.jm[id]; });
  }

  /** Old: data-a="qdp" / "qdm": qada prayers made up that day. */
  changeQada(k: string, p: PrayerId, delta: 1 | -1): void {
    this.changeQuality(k, (x) => {
      x.qd[p] = Math.max(0, (x.qd[p] || 0) + delta);
      if (!x.qd[p]) delete x.qd[p];
    });
    if (delta > 0) this.qadaToast(k, 'تقبّل الله', undefined, () => this.changeQada(k, p, -1));
  }

  /** One of each of these prayers made up that day. */
  addQadaDay(k: string, ps: PrayerId[]): void {
    const add = (n: 1 | -1) => this.changeQuality(k, (x) => {
      for (const p of ps) {
        x.qd[p] = Math.max(0, (x.qd[p] || 0) + n);
        if (!x.qd[p]) delete x.qd[p];
      }
    });
    add(1);
    this.qadaToast(k, 'تقبّل الله، اتسجّل قضاء يوم كامل', () => add(-1), () => add(-1));
  }

  /** When that was the last prayer owed, the count starts over, and "تراجع" brings both back. */
  private qadaToast(k: string, text: string, undo: (() => void) | undefined, takeBack: () => void): void {
    const reopen = this.qada.finish(k);
    if (reopen) this.toast.show('خلصت كل اللي عليك، تقبّل الله', () => { reopen(); takeBack(); });
    else this.toast.show(text, undo);
  }

  /** Old: data-a="nrp" / "nrm": rakahs of a nafl that day. */
  changeNaflRakahs(k: string, id: string, delta: 1 | -1): void {
    this.changeQuality(k, (x) => { x.nr[id] = stepRakahs(id, x.nr[id] || 0, delta); });
  }

  /**
   * The prayer area of the day's score (old stAreas(k).p): prayers done / 5 × 100,
   * or null when a woman marked the day as excused (the day is then not counted).
   */
  dayPercent(k: string): number | null {
    if (!this.settings.isMale() && this.isExcused(k)) return null;
    return (prayedCount(this.get(k)) / 5) * 100;
  }

  /** Old: (get('rd-'+k)||{}).ex */
  isExcused(k: string): boolean {
    return !!this.storage.get<DayExtraRecord>('rd-' + k)?.ex;
  }

  /** Old: data-a="pex" (rdSet). */
  toggleExcused(k: string): void {
    const o = { ...(this.storage.get<DayExtraRecord>('rd-' + k) ?? {}) };
    o.ex = !o.ex;
    this.storage.put('rd-' + k, o);
  }
}

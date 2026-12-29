import { Injectable, inject } from '@angular/core';
import { DayRecordRepository } from '../../../core/day/day-record.repository';
import { SettingsService } from '../../../core/settings/settings.service';
import { StorageService } from '../../../core/storage/storage.service';
import { arNum } from '../../../core/utils/number.utils';
import { addDays, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { DayTest, PrayerDay, StreakId, naflDone, streakRules } from '../domain/prayer.rules';

/** Reading many days back: streaks and records. */
@Injectable({ providedIn: 'root' })
export class PrayerHistoryService {
  private readonly storage = inject(StorageService);
  private readonly days = inject(DayRecordRepository);
  private readonly settings = inject(SettingsService);

  day(k: string): PrayerDay {
    return this.days.get(k) as unknown as PrayerDay;
  }

  /** Old: fk0 / firstK. The first day anything was recorded (today if nothing older). */
  firstDayKey(): string {
    let m = toDayKey(new Date());
    for (const k of this.storage.keys()) if (k.startsWith('d-') && k.slice(2) < m) m = k.slice(2);
    return m;
  }

  /** Old: PSF with MALE() applied. */
  rules(): Record<StreakId, [DayTest, string]> {
    return streakRules(this.settings.isMale());
  }

  /** Old: pStreak. Days in a row up to today (or up to yesterday if today is not done yet). */
  streak(test: DayTest): number {
    let d = new Date(), n = 0;
    if (!test(this.day(toDayKey(d)))) d = addDays(d, -1);
    for (let i = 0; i < 3650; i++) {
      if (!test(this.day(toDayKey(d)))) break;
      n++;
      d = addDays(d, -1);
    }
    return n;
  }

  /** Old: pBest. The longest run ever. */
  best(test: DayTest): number {
    const tk = toDayKey(new Date());
    let b = 0, c = 0;
    for (let d = fromDayKey(this.firstDayKey()); toDayKey(d) <= tk; d = addDays(d, 1)) {
      if (test(this.day(toDayKey(d)))) { c++; b = Math.max(b, c); } else c = 0;
    }
    return b;
  }

  /** Old: ntStreak. Days in a row a nafl was prayed. */
  naflStreak(id: string): number {
    return this.streak((d) => naflDone(d, id));
  }

  /**
   * Old: pRecWrap. Runs a change; if it makes a streak beat its record (and it is 3+ days),
   * returns the "new record" message to show.
   */
  checkRecord(change: () => void): string | null {
    const rules = Object.entries(this.rules()) as Array<[StreakId, [DayTest, string]]>;
    const before = new Map(rules.map(([id, [test]]) => [id, this.best(test)]));
    change();
    for (const [id, [test, name]] of rules) {
      const s = this.streak(test);
      if (s > before.get(id)! && s >= 3) return `رقم قياسي جديد: ${name} ${arNum(s)} يوم ورا بعض!`;
    }
    return null;
  }
}

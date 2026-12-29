import { Injectable, computed, inject } from '@angular/core';
import { DayRecordRepository } from '../../../core/day/day-record.repository';
import { CalendarService } from '../../../core/state/calendar.service';
import { daysOfMonth, isFuture, toDayKey, todayKey } from '../../../core/utils/date.utils';
import { PrayerDay } from '../domain/prayer.rules';
import { PrayerHistoryService } from './prayer-history.service';

/** The month shown on the prayer page (old: monthDays(month), past, dayDoc). */
@Injectable({ providedIn: 'root' })
export class PrayerMonthService {
  private readonly cal = inject(CalendarService);
  private readonly days = inject(DayRecordRepository);
  private readonly history = inject(PrayerHistoryService);

  /** Every day of the month (for the day-by-day tables). */
  readonly allDays = computed(() => daysOfMonth(this.cal.month()));
  /** Days that already came (old: past in vPrayer). */
  readonly past = computed(() => this.allDays().filter((d) => !isFuture(d)));
  /** Past days since the first recorded day (old: past in vPrayerExtra). */
  readonly recorded = computed(() => {
    const first = this.history.firstDayKey();
    return this.past().filter((d) => toDayKey(d) >= first);
  });

  /** Old: dayDoc(key(d)) */
  doc(d: Date): PrayerDay {
    return this.days.get(toDayKey(d)) as unknown as PrayerDay;
  }

  readonly key = toDayKey;
  readonly isFuture = isFuture;
  isToday(d: Date): boolean {
    return toDayKey(d) === todayKey();
  }
}

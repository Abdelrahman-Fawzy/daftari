import { Injectable, computed, inject, signal } from '@angular/core';
import { addDays, toDayKey } from '../../../core/utils/date.utils';
import { PrayerLocationService } from '../../prayer/data/prayer-location.service';
import { calcPrayerTimes } from '../../prayer/domain/prayer-times';
import { ramadanCountdown } from '../domain/countdown';

/**
 * The clock of the Ramadan section: ticks every 20 seconds like the old
 * setInterval(rmTick, 20000), so the countdown and the header pill stay live
 * and the phase changes by itself at midnight.
 */
@Injectable({ providedIn: 'root' })
export class RamadanClock {
  private readonly location = inject(PrayerLocationService);

  readonly now = signal(new Date());
  /** Only changes once a day, so things that depend on the date only re-run then. */
  readonly todayKey = computed(() => toDayKey(this.now()));

  /** Old: rmCD() */
  readonly countdown = computed(() => {
    const now = this.now(), c = this.location.location();
    return ramadanCountdown(now, calcPrayerTimes(now, c), calcPrayerTimes(addDays(now, 1), c));
  });

  constructor() {
    setInterval(() => this.now.set(new Date()), 20000);
  }
}

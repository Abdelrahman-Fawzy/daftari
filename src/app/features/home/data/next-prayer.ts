import { Injectable, inject } from '@angular/core';
// TODO(api): use prayer.api.ts once it exports the next prayer (old pNext / inTxt).
import { PrayerLocationService } from '../../prayer/data/prayer-location.service';
import { calcPrayerTimes, formatClock, inText, nextPrayer } from '../../prayer/domain/prayer-times';
import { PRAYERS } from '../../prayer/prayer.api';

/** One stop of the prayer line in the hero. */
export interface PrayerStop {
  id: (typeof PRAYERS)[number][0];
  name: string;
  time: string;
  next: boolean;
}

/** Read-only: "العصر بعد ١:٢٠ ساعة" for the hero link (old `${x.nm} بعد ${inTxt(x.in)}`). */
@Injectable({ providedIn: 'root' })
export class NextPrayerReader {
  private readonly location = inject(PrayerLocationService);

  text(now: Date): string {
    const x = nextPrayer(now, this.location.location());
    return `${x.nm} بعد ${inText(x.in)}`;
  }

  /** Today's five prayers with their times (no ص / م, to stay short). */
  stops(now: Date): PrayerStop[] {
    const city = this.location.location();
    const times = calcPrayerTimes(now, city), next = nextPrayer(now, city);
    return PRAYERS.map(([id, name]) => ({
      id,
      name,
      time: formatClock(times[id], now).replace(/[^٠-٩:]/g, ''),
      next: next.p === id && next.at === times[id],
    }));
  }
}

import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { PrayerLocationService } from '../data/prayer-location.service';
import { TIMES_ROW, calcPrayerTimes, formatClock, inText, nextPrayer } from '../domain/prayer-times';
import { CitySelectComponent } from './city-select.component';

/**
 * Old: pTimesBar(k). Today's prayer times with the next prayer, on top of the day card.
 * The "الظهر بعد ٢٠ دقيقة" line refreshes every 30 seconds (old setInterval on [data-pnext]).
 */
@Component({
  selector: 'div[appPrayerTimesBar]',
  host: { class: 'ptimes' },
  imports: [CitySelectComponent],
  template: `
    <div class="pnx"><select class="pcsel" appCitySelect aria-label="المدينة (لمواعيد الصلاة)"></select><b data-pnext>{{ next().nm }} بعد {{ inText(next().in) }}</b></div>
    <div class="ptl">
      @for (r of row; track r[0]) {
        <span [class.on]="next().p === r[0]"><small>{{ r[1] }}</small>{{ clock(times()[r[0]]) }}</span>
      }
    </div>
  `,
})
export class PrayerTimesBarComponent {
  private readonly loc = inject(PrayerLocationService);
  private readonly now = signal(new Date());
  protected readonly row = TIMES_ROW;
  protected readonly inText = inText;
  protected readonly times = computed(() => calcPrayerTimes(this.now(), this.loc.location()));
  protected readonly next = computed(() => nextPrayer(this.now(), this.loc.location()));

  constructor() {
    const timer = setInterval(() => this.now.set(new Date()), 30000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected clock(mn: number): string {
    return formatClock(mn, this.now());
  }
}

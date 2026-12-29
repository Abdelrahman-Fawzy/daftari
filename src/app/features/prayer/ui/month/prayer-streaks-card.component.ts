import { Component, computed, inject } from '@angular/core';
import { ArNumPipe } from '../../../../shared/pipes/ar-num.pipe';
import { PrayerHistoryService } from '../../data/prayer-history.service';
import { ZeroBadgeDirective } from '../../../../shared/directives/zero-badge.directive';

/** Old: "أيام ورا بعض" card of vPrayerExtra: each streak now and its record. */
@Component({
  selector: 'section[appPrayerStreaksCard]',
  host: { class: 'card' },
  imports: [ZeroBadgeDirective, ArNumPipe],
  template: `
    <h2>أيام ورا بعض</h2>
    @for (s of streaks(); track s.name) {
      <div class="row"><span class="t">{{ s.name }}<small>أطول سلسلة {{ s.best | arNum }} يوم</small></span><span class="big" style="font-size:26px">{{ s.now | arNum }}</span></div>
    }
  `,
})
export class PrayerStreaksCardComponent {
  private readonly history = inject(PrayerHistoryService);
  protected readonly streaks = computed(() =>
    Object.values(this.history.rules()).map(([test, name]) => ({ name, now: this.history.streak(test), best: this.history.best(test) })),
  );
}

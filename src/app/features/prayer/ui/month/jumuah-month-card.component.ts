import { Component, computed, inject } from '@angular/core';
import { percent } from '../../../../core/utils/number.utils';
import { ArNumPipe } from '../../../../shared/pipes/ar-num.pipe';
import { PrayerMonthService } from '../../data/prayer-month.service';
import { JUMUAH_ITEMS } from '../../domain/prayer.rules';

/**
 * Old: "الجمعة" card of vPrayerExtra. Show it only when the month has a past Friday:
 *   @if (fridays().length) { <section appJumuahMonthCard></section> }
 */
@Component({
  selector: 'section[appJumuahMonthCard]',
  host: { class: 'card' },
  imports: [ArNumPipe],
  template: `
    <h2>الجمعة <small>{{ fridays().length | arNum }} جمعة الشهر ده</small></h2>
    @for (r of rows(); track r.id) {
      <div class="srow"><span>{{ r.n }}</span><div class="bar"><span [style.width.%]="pc(r.c, fridays().length)" style="background:var(--goldfill)"></span></div><b>{{ r.c | arNum }}/{{ fridays().length | arNum }}</b></div>
    }
  `,
})
export class JumuahMonthCardComponent {
  private readonly month = inject(PrayerMonthService);
  protected readonly pc = percent;
  protected readonly fridays = computed(() => this.month.recorded().filter((d) => d.getDay() === 5));
  protected readonly rows = computed(() =>
    JUMUAH_ITEMS.map(([id, n]) => ({ id, n, c: this.fridays().filter((d) => this.month.doc(d).jm?.[id]).length })),
  );
}

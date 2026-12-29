import { Component, input } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { StatsModel } from '../data/period-stats.service';

/** "العادات" card of the stats page (old vStats habits section). */
@Component({
  selector: 'section[appStatsHabitsCard]',
  host: { class: 'card' },
  template: `
    @let h = habits();
    <h2>العادات <small>{{ ar(h.pH) }}٪{{ isDay() ? '' : ' في المتوسط' }}</small></h2>
    @for (r of h.rows; track $index) {<div class="srow"><span><span data-u>{{ r.name }}</span><small>{{ r.sub }}</small></span><div class="bar" [class.warn]="r.warn"><span [style.width.%]="r.v"></span></div><b>{{ r.val }}</b></div>} @empty {<div class="empty">مفيش عادات.</div>}
    @if (h.week) {<h3 class="sh3">حسب يوم الأسبوع</h3>@for (x of h.week; track $index) {<div class="srow"><span>{{ x.n }}</span><div class="bar"><span [style.width.%]="x.w" [style.background]="x.best ? 'var(--goldfill)' : null"></span></div><b>{{ x.val }}</b></div>}}
  `,
})
export class StatsHabitsCardComponent {
  readonly habits = input.required<StatsModel['habits']>();
  readonly isDay = input(false);
  protected readonly ar = arNum;
}

import { Component, input } from '@angular/core';
import { StatsModel } from '../data/period-stats.service';
import { StatsDonutComponent, StatsKpiComponent } from './bits.components';

/** "الصلاة" card of the stats page (old vStats prayer section). */
@Component({
  selector: 'section[appStatsPrayerCard]',
  imports: [StatsKpiComponent, StatsDonutComponent],
  host: { class: 'card' },
  template: `
    @let p = prayer();
    <h2>الصلاة</h2><div class="kpis">@for (k of p.kpis; track $index) {<div [appStatsKpi]="k"></div>}</div>
    @if (p.donuts) {<div class="dng">@for (d of p.donuts; track $index) {<div [appStatsDonut]="d"></div>}</div>}
    @if (p.rows) {
      <h3 class="sh3">كل فرض</h3>@for (r of p.rows; track $index) {<div class="srow"><span>{{ r.n }}<small>{{ r.sub }}</small></span><div class="stk" role="img" [attr.aria-label]="r.aria">@for (s of r.segs; track $index) {<span [style.flex]="s.flex" [style.background]="s.c" [title]="s.tip"></span>}</div><b>{{ r.pct }}</b></div>}<div class="leg"><span><i style="background:var(--c1)"></i>في المسجد</span><span><i style="background:var(--c3)"></i>في البيت</span><span><i style="background:var(--cg)"></i>ماصليتهاش</span></div>
    }
  `,
})
export class StatsPrayerCardComponent {
  readonly prayer = input.required<StatsModel['prayer']>();
}

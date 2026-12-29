import { Component, input } from '@angular/core';
import { Delta, DonutModel } from '../domain/charts';
import { Kpi } from '../data/period-stats.service';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** The "+٥٪ عن الشهر اللي فات" line (old dl). Use as <span [appStatsDelta]="d"></span>. */
@Component({
  selector: 'span[appStatsDelta]',
  host: { class: 'dl', '[class.up]': "d().cls === 'up'", '[class.dn]': "d().cls === 'dn'" },
  template: `{{ d().text }}`,
})
export class StatsDeltaComponent {
  readonly d = input.required<Delta>({ alias: 'appStatsDelta' });
}

/** One number box inside .kpis (old kp). Use as <div [appStatsKpi]="k"></div>. */
@Component({
  selector: 'div[appStatsKpi]',
  imports: [ZeroBadgeDirective, StatsDeltaComponent],
  template: `@let x = k();<small [attr.data-u]="x.ut ? '' : null">{{ x.t }}</small><span class="big">{{ x.v }}</span>{{ x.u || '' }}@if (x.sub) {<br><small>{{ x.sub }}</small>}@if (x.d) {<span [appStatsDelta]="x.d"></span>}`,
})
export class StatsKpiComponent {
  readonly k = input.required<Kpi>({ alias: 'appStatsKpi' });
}

/** A donut chart with its legend (old donut). Use as <div [appStatsDonut]="d"></div>. */
@Component({
  selector: 'div[appStatsDonut]',
  host: { class: 'dnw' },
  template: `
    @let x = d();
    <p class="dnt">{{ x.title }}</p>
    @if (x.empty) {
      <p class="note">{{ x.empty }}</p>
    } @else {
      <div class="dn"><svg viewBox="0 0 120 120" role="img" [attr.aria-label]="x.aria"><g transform="rotate(-90 60 60)">@for (s of x.segs; track $index) {<circle r="42" cx="60" cy="60" fill="none" [attr.stroke]="s.c" stroke-width="16" [attr.stroke-dasharray]="s.dash" [attr.stroke-dashoffset]="s.offset"><title>{{ s.tip }}</title></circle>}</g><text x="60" y="62" text-anchor="middle" class="dnv">{{ x.center }}</text><text x="60" y="78" text-anchor="middle" class="dns">{{ x.sub }}</text></svg>
        <ul class="dnl">@for (l of x.legend; track $index) {<li><i [style.background]="l.c"></i><span [attr.data-u]="l.u ? '' : null">{{ l.n }}</span><b>{{ l.v }}</b><small>{{ l.pct }}</small></li>}</ul></div>
    }
  `,
})
export class StatsDonutComponent {
  readonly d = input.required<DonutModel>({ alias: 'appStatsDonut' });
}

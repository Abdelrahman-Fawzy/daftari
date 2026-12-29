import { Component, input } from '@angular/core';
import { DonutModel } from '../domain/charts';
import { Kpi, MiniChart } from '../data/period-stats.service';
import { StatsDonutComponent, StatsKpiComponent } from './bits.components';

/** "الأقسام يوم بيوم": one small chart per section (old stMini). */
@Component({
  selector: 'section[appStatsMinisCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    @let m = minis();
    <h2>{{ m.title }} <small>كل رسم لوحده بمقياسه</small></h2><div class="minis">@for (x of m.items; track x.n) {<div class="mini"><div class="mnh"><b>{{ x.n }}</b><small>{{ x.total }}</small></div><div class="mcols" role="img" [attr.aria-label]="x.n">@for (b of x.bars; track $index) {<div [title]="b.tip"><i [style.height]="b.h"></i></div>}</div><div class="mnf"><small>{{ x.first }}</small><small>{{ x.top }}</small><small>{{ x.last }}</small></div></div>}</div>
  `,
})
export class StatsMinisCardComponent {
  readonly minis = input.required<{ title: string; items: MiniChart[] }>();
}

/** "فلوسك ومذاكرتك": spending by category and study by plan (old dMoney + dStudy). */
@Component({
  selector: 'section[appStatsMoneyStudyCard]',
  imports: [StatsDonutComponent],
  host: { class: 'card' },
  template: `<h2>فلوسك ومذاكرتك <small>في الفترة دي</small></h2><div class="dng" style="margin-top:0">@for (d of donuts(); track $index) {<div [appStatsDonut]="d"></div>}</div>`,
})
export class StatsMoneyStudyCardComponent {
  readonly donuts = input.required<DonutModel[]>();
}

/** "باقي الأرقام": reading, study, money, tasks, health, weight, goals. */
@Component({
  selector: 'section[appStatsNumbersCard]',
  imports: [StatsKpiComponent],
  host: { class: 'card' },
  template: `<h2>باقي الأرقام</h2><div class="kpis">@for (k of kpis(); track $index) {<div [appStatsKpi]="k"></div>}</div>`,
})
export class StatsNumbersCardComponent {
  readonly kpis = input.required<Kpi[]>();
}

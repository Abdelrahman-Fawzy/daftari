import { Component, input } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { StatsModel } from '../data/period-stats.service';
import { StatsDeltaComponent } from './bits.components';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** The period's average score with the day pills or the bar chart (hero of old vStats). */
@Component({
  selector: 'section[appStatsScoreCard]',
  imports: [ZeroBadgeDirective, StatsDeltaComponent],
  host: { class: 'card' },
  template: `
    @let m = model();
    <h2>{{ m.isDay ? 'نسبة اليوم' : 'متوسط يومك' }} <small>{{ m.isDay ? 'من كل الأقسام' : ar(m.score.L) + ' يوم · من كل الأقسام' }}</small></h2>
    <div class="sbig"><span class="big" style="font-size:clamp(44px,8vw,64px)">{{ ar(m.score.value) }}٪</span>@if (m.score.delta) {<span [appStatsDelta]="m.score.delta"></span>}@if (m.isDay) {@if (m.score.value >= m.goal) {<span class="dl up">عدّيت هدفك ({{ ar(m.goal) }}٪)</span>}} @else {<span class="dl">عدّيت هدفك ({{ ar(m.goal) }}٪) في {{ ar(m.score.hit) }} من {{ ar(m.score.L) }} يوم</span>}</div>
    @if (!m.active) {<p class="note">لسه ما سجّلتش حاجة في الفترة دي. أول ما تعلّم على أي حاجة، النسبة وكشف الحساب والملاحظات هيظهروا هنا.</p>}
    @if (m.dayChart; as c) {
      <div class="dday">@for (o of c.areas; track $index) {<span class="pill"><i class="sw" [style.background]="o.c"></i>{{ o.text }}</span>}</div>
      <div class="dday">@for (o of c.prayers; track $index) {<span class="pill" [class.m]="o.cls === 'm'" [class.h]="o.cls === 'h'">{{ o.text }}</span>}</div>
      <div class="dday">@for (o of c.nafl; track $index) {<span class="pill" [class.h]="o.on"><span data-u>{{ o.name }}</span>{{ o.text }}</span>}<span class="pill" [class.h]="c.rawatib.on">{{ c.rawatib.text }}</span></div>
      <div class="dday">@for (o of c.habits; track $index) {<span class="pill" [class.h]="o.on"><span data-u>{{ o.name }}</span>{{ o.text }}</span>}</div>
    }
    @if (m.colsChart; as c) {
      <div class="cols" [class.year]="c.cls === 'year'" [class.week]="c.cls === 'week'" role="img" [attr.aria-label]="c.aria">@for (o of c.cols; track $index) {<div class="col" [class.fut]="o.fut" [class.tod]="o.tod" [title]="o.tip"><i [style.height]="o.h"></i><small>{{ o.lab }}</small></div>}<svg class="ovl" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line class="gl" x1="0" x2="100" [attr.y1]="c.goalY" [attr.y2]="c.goalY"/>@if (c.ma) {<polyline class="ma" [attr.points]="c.ma"/>}</svg></div>
      <div class="leg"><span><i style="background:var(--teal2)"></i>نسبة {{ c.unit }}</span>@if (c.ma) {<span><i style="background:var(--ink);height:3px;vertical-align:3px"></i>متوسط آخر ٧ أيام</span>}<span><i style="background:var(--goldfill);height:3px;vertical-align:3px"></i>هدفك {{ ar(m.goal) }}٪</span></div>
    }
  `,
})
export class StatsScoreCardComponent {
  readonly model = input.required<StatsModel>();
  protected readonly ar = arNum;
}

import { Component, input } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { StatsModel } from '../data/period-stats.service';

/** "عجلة الحياة": the radar and the average of each section (old radar + AR rows). */
@Component({
  selector: 'section[appStatsWheelCard]',
  host: { class: 'card' },
  template: `
    @let w = wheel();
    <h2>عجلة الحياة <small>متوسط كل قسم</small></h2>
    @if (w.radar; as r) {
      <svg class="radar" viewBox="0 0 380 250" role="img" [attr.aria-label]="r.aria">@for (g of r.grid; track $index) {<polygon [attr.points]="g" fill="none" stroke="var(--line)"/>}@for (a of r.axes; track $index) {<line x1="190" y1="125" [attr.x2]="a.x2" [attr.y2]="a.y2" stroke="var(--line)"/><text [attr.x]="a.lx" [attr.y]="a.ly" [attr.text-anchor]="a.anchor" direction="rtl" class="rl">{{ a.label }}</text>}@if (r.prev) {<polygon [attr.points]="r.prev" fill="none" stroke="var(--mut)" stroke-width="1.5" stroke-dasharray="4 4"/>}<polygon [attr.points]="r.main" fill="var(--c1)" fill-opacity=".16" stroke="var(--c1)" stroke-width="2" stroke-linejoin="round"/>@for (d of r.dots; track $index) {<circle [attr.cx]="d.x" [attr.cy]="d.y" r="4.5" fill="var(--c1)" stroke="var(--card)" stroke-width="2"><title>{{ d.tip }}</title></circle>}</svg><div class="leg" style="justify-content:center"><span><i style="background:var(--c1)"></i>الفترة دي</span>@if (w.prevLegend) {<span><i style="background:var(--mut)"></i>{{ w.prevLegend }}</span>}</div>
    }
    <div style="margin-top:8px">@for (o of w.rows; track o.x) {<div class="srow"><span><i class="sw" [style.background]="o.c"></i>{{ o.n }}@if (o.d != null) {<small class="dl" [class.up]="o.d > 0" [class.dn]="o.d < 0">{{ o.d ? (o.d > 0 ? '+' : '−') + ar(abs(o.d)) + ' نقطة' : 'زي ما هو' }}</small>}</span><div class="bar"><span [style.width.%]="round(o.v)" [style.background]="o.c"></span></div><b>{{ ar(round(o.v)) }}٪</b></div>}</div>
  `,
})
export class StatsWheelCardComponent {
  readonly wheel = input.required<NonNullable<StatsModel['wheel']>>();
  protected readonly ar = arNum;
  protected readonly round = Math.round;
  protected readonly abs = Math.abs;
}

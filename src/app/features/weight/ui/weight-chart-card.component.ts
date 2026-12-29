import { Component, ElementRef, OnDestroy, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { WeightRepository } from '../data/weight.repository';
import { weightChart } from '../domain/weight-chart';

/**
 * "المنحنى": weights vs the target line (old drawW).
 * The drawing depends on the svg's pixel size, so a ResizeObserver keeps it in step (old wro).
 */
@Component({
  selector: 'section[appWeightChartCard]',
  host: { class: 'card' },
  template: `
    <h2>المنحنى <small>بالأسابيع</small></h2><div class="fig"><svg #svg id="wsvg" role="img" aria-label="منحنى وزنك مقارنة بالمسار المستهدف">
      @if (chart(); as ch) {
        @for (g of ch.grid; track $index) {
          <svg:line [attr.x1]="ch.left" [attr.x2]="ch.right" [attr.y1]="g.y" [attr.y2]="g.y" stroke="var(--line)" />
          <svg:text [attr.x]="ch.left - 6" [attr.y]="g.y + 4" font-size="12" text-anchor="end" fill="var(--mut)">{{ g.label }}</svg:text>
        }
        @for (w of ch.weeks; track $index) {
          <svg:text [attr.x]="w.x" [attr.y]="ch.height - 8" font-size="12" text-anchor="middle" fill="var(--mut)">{{ w.label }}</svg:text>
        }
        <svg:line [attr.x1]="ch.target.x1" [attr.y1]="ch.target.y1" [attr.x2]="ch.target.x2" [attr.y2]="ch.target.y2" stroke="var(--goldfill)" stroke-width="2" stroke-dasharray="6 5" />
        @if (ch.forecast; as f) {
          <svg:line [attr.x1]="f.x1" [attr.y1]="f.y1" [attr.x2]="f.x2" [attr.y2]="f.y2" stroke="var(--mut)" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round" />
        }
        @if (ch.line) {
          <svg:polyline fill="none" stroke="var(--teal2)" stroke-width="3" stroke-linejoin="round" [attr.points]="ch.line" />
        }
        @for (p of ch.dots; track $index) {
          <svg:circle [attr.cx]="p.x" [attr.cy]="p.y" r="4.5" fill="var(--teal2)" stroke="var(--card)" stroke-width="2"><svg:title>{{ p.title }}</svg:title></svg:circle>
        }
        @if (ch.last; as lp) {
          <svg:text [attr.x]="lp.x" [attr.y]="lp.y" font-size="13" font-weight="600" [attr.text-anchor]="lp.anchor" fill="var(--ink)">{{ lp.label }}</svg:text>
        }
      }
    </svg></div>
    <div class="leg"><span><i style="background:var(--teal2)"></i>وزنك الفعلي</span><span><i style="background:var(--goldfill)"></i>المسار المستهدف</span><span><i style="background:var(--mut)"></i>توقّعك بمعدلك الحالي</span></div>
  `,
})
export class WeightChartCardComponent implements OnDestroy {
  private readonly repo = inject(WeightRepository);
  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');
  private readonly size = signal({ w: 0, h: 0 });
  private observer?: ResizeObserver;

  protected readonly chart = computed(() => {
    const { w, h } = this.size();
    return w && h ? weightChart(this.repo.config(), this.repo.values(), w, h) : null;
  });

  constructor() {
    afterNextRender(() => {
      const el = this.svg().nativeElement;
      const measure = () => this.size.set({ w: el.clientWidth, h: el.clientHeight });
      measure();
      this.observer = new ResizeObserver(measure);
      this.observer.observe(el);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}

import { Component, computed, inject } from '@angular/core';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { arNum, percent } from '../../../core/utils/number.utils';
import { todayKey } from '../../../core/utils/date.utils';
import { ReadingRepository } from '../data/reading.repository';
import { ReadingConfig } from '../domain/reading.models';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** Today / streak / books this year / pages this year, and the two targets. Old: first card of vReading */
@Component({
  selector: 'section[appReadingSummaryCard]',
  imports: [ZeroBadgeDirective, ArNumPipe],
  host: { class: 'card' },
  template: `
    <div class="kpis">
      <div><small>النهارده</small><span class="big">{{ today() | arNum }}</span> من {{ cfg().daily | arNum }} صفحة<div class="bar"><span [style.width.%]="pct(today(), cfg().daily)"></span></div></div>
      <div><small>أيام ورا بعض</small><span class="big">{{ streak() | arNum }}</span> يوم</div>
      <div><small>كتب خلصتها في {{ yearText }}</small><span class="big">{{ yearDone() | arNum }}</span> من {{ cfg().year | arNum }}<div class="bar"><span [style.width.%]="pct(yearDone(), cfg().year)" style="background:var(--goldfill)"></span></div></div>
      <div><small>صفحات السنة</small><span class="big">{{ yearPages() | arNum }}</span></div>
    </div>
    <div class="cfg" style="margin-top:14px"><label class="fld"><span>هدفي في اليوم (صفحة)</span><input type="number" min="1" [value]="cfg().daily" (change)="setTarget('daily', $event)"></label><label class="fld"><span>هدفي في السنة (كتاب)</span><input type="number" min="1" [value]="cfg().year" (change)="setTarget('year', $event)"></label></div>
  `,
})
export class ReadingSummaryCardComponent {
  private readonly repo = inject(ReadingRepository);
  private readonly year = String(new Date().getFullYear());

  /** Year without the thousands separator: "٢٠٢٦" */
  protected readonly yearText = arNum(+this.year).replace(/٬/g, '');
  protected readonly cfg = this.repo.config;
  protected readonly today = computed(() => this.repo.pagesOn(todayKey()));
  protected readonly streak = computed(() => this.repo.streak());
  protected readonly yearDone = computed(
    () => this.repo.books().filter((b) => b.status === 'done' && (b.finished || '').startsWith(this.year)).length,
  );
  protected readonly yearPages = computed(() => this.repo.pagesInYear(this.year));

  protected pct(v: number, target: number): number {
    return percent(Math.min(v, target), target);
  }

  /** Old: change on data-a="rc" */
  protected setTarget(field: keyof ReadingConfig, e: Event): void {
    const x = parseInt((e.target as HTMLInputElement).value);
    if (x > 0) this.repo.setConfig(field, x);
  }
}

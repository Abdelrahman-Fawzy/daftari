import { Component, computed, inject, input } from '@angular/core';
import { percent } from '../../../../core/utils/number.utils';
import { ArNumPipe } from '../../../../shared/pipes/ar-num.pipe';
import { PrayerDayService } from '../../data/prayer-day.service';
import { QadaService } from '../../data/qada.service';
import { daysToDuration, planDays, prayersCount } from '../../domain/qada';
import { QadaRowComponent } from '../qada-row.component';

/** What is left, and the counters of what was made up on the chosen day. */
@Component({
  selector: 'section[appQadaSummaryCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  imports: [ArNumPipe, QadaRowComponent],
  template: `
    @let x = q();
    <h2>اللي عليك <small>قضيت {{ done() | arNum }} من {{ x.tot | arNum }}</small></h2>
    @if (x.left) {
      <p class="rmbig">فاضل {{ prayers(x.left) }}</p>
      <p class="note" style="margin-top:0">يعني ما يعادل {{ duration() }}.</p>
    } @else {
      <p class="rmbig">خلصت اللي عليك كله، تقبّل الله.</p>
      <button class="btn" style="margin-bottom:10px" (click)="qada.finish(dayKey())">ابدأ حساب جديد من الصفر</button>
    }
    <div class="bar" style="margin:4px 0 12px" role="img" [attr.aria-label]="'خلصت ' + (pc(done(), x.tot) | arNum) + '٪'"><span [style.width.%]="pc(done(), x.tot)"></span></div>
    <div appQadaRow [dayKey]="dayKey()"></div>
    @if (fullDay().length > 1 && !qada.isBeforeStart(dayKey())) {
      <button class="btn" style="margin-top:10px" (click)="day.addQadaDay(dayKey(), fullDay())">قضيت يوم كامل ({{ prayers(fullDay().length) }})</button>
    }
  `,
})
export class QadaSummaryCardComponent {
  readonly dayKey = input.required<string>();

  protected readonly qada = inject(QadaService);
  protected readonly day = inject(PrayerDayService);
  protected readonly q = this.qada.info;
  protected readonly pc = percent;
  protected readonly prayers = prayersCount;

  protected readonly done = computed(() => this.q().tot - this.q().left);
  protected readonly duration = computed(() => daysToDuration(planDays(this.q(), 1), this.qada.calendar()));
  /** One of each prayer still owed. */
  protected readonly fullDay = computed(() => this.q().r.filter((x) => x.left).map((x) => x.p));
}

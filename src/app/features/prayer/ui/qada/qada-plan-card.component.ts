import { Component, computed, inject } from '@angular/core';
import { addDays, fromDayKey, todayKey } from '../../../../core/utils/date.utils';
import { arNum, arNum1 } from '../../../../core/utils/number.utils';
import { QadaService } from '../../data/qada.service';
import { daysToDuration, planDays, planEnd } from '../../domain/qada';

const longDate = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });

/** "هتخلص إمتى؟": the end date for the chosen plan, and for the real pace. */
@Component({
  selector: 'section[appQadaPlanCard]',
  host: { class: 'card' },
  template: `
    <h2>هتخلص إمتى؟</h2>
    <label class="fld"><span>ناوي تقضي</span><select (change)="qada.setPlan(+$any($event.target).value)">@for (o of options; track o.n) {<option [value]="o.n" [selected]="o.n === qada.plan()">{{ o.text }}</option>}</select></label>
    <p class="rmbig" style="margin-top:10px">{{ end() }}</p>
    <p class="note" style="margin-top:0">{{ condition() }}: {{ length() }}.</p>
    <p class="note">{{ pace() }}</p>
  `,
})
export class QadaPlanCardComponent {
  protected readonly qada = inject(QadaService);
  protected readonly options = [1, 2, 3, 4, 5].map((n) => ({
    n, text: n === 1 ? 'مع كل فرض، فرض فايت' : n === 2 ? 'مع كل فرض، فرضين فايتين' : `مع كل فرض، ${arNum(n)} فروض فايتة`,
  }));

  /** The start day while it is still ahead, then today. */
  private readonly from = computed(() => (this.qada.isBeforeStart(todayKey()) ? this.qada.start() : todayKey()));
  protected readonly condition = computed(() =>
    this.from() !== todayKey() ? `لو بدأت يوم ${longDate(fromDayKey(this.from()))} والتزمت كل يوم`
      : this.qada.start() ? 'لو التزمت كل يوم من النهارده' : 'لو بدأت النهارده والتزمت كل يوم');
  protected readonly end = computed(() => longDate(fromDayKey(planEnd(this.qada.info(), this.qada.plan(), this.from()))));
  protected readonly length = computed(() => daysToDuration(planDays(this.qada.info(), this.qada.plan()), 'g'));
  protected readonly pace = computed(() => {
    const q = this.qada.info();
    if (!(q.pace > 0)) return 'سجّل اللي بتقضيه كل يوم، وهحسبلك كمان بمعدلك الفعلي.';
    return `بمعدلك الفعلي (${arNum1(q.pace)} صلاة في اليوم) هتخلص حوالي ${longDate(addDays(new Date(), Math.ceil(q.left / q.pace)))}.`;
  });
}

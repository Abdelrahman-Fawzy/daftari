import { Component, computed, inject, input } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { daysOfMonth, isFuture, toDayKey } from '../../../core/utils/date.utils';
import { MoneyRepository } from '../data/money.repository';
import { monthDate, ofMonth, pounds, shortDay, sumWhere } from '../domain/money.rules';

/** "الصرف كل يوم": one column per day of the month [vMoney cols]. */
@Component({
  selector: 'section[appMoneyDailyChart]',
  host: { class: 'card' },
  template: `
    <h2>الصرف كل يوم <small>{{ eg(total()) }}</small></h2>
    <div class="cols" role="img" aria-label="المصروف كل يوم">
      @for (c of columns(); track c.key) {
        <div class="col" [class.fut]="c.fut" [class.tod]="c.today" [title]="c.title"><i [style.height.%]="c.height"></i><small>{{ c.label }}</small></div>
      }
    </div>
    <p class="note">كل عمود يوم، وطوله اللي صرفته فيه من غير المصاريف الثابتة والجمعية والزكاة.</p>
  `,
})
export class DailyChartComponent {
  private readonly repo = inject(MoneyRepository);
  readonly monthKey = input.required<string>();

  /** Spending of each day, without fixed items. */
  private readonly days = computed(() => {
    const a = ofMonth(this.repo.transactions(), this.monthKey());
    return daysOfMonth(monthDate(this.monthKey())).map((d) => {
      const key = toDayKey(d);
      return { d, key, v: sumWhere(a, (x) => x.type === 'out' && !x.fix && x.date === key) };
    });
  });

  protected readonly total = computed(() => this.days().reduce((s, x) => s + x.v, 0));

  protected readonly columns = computed(() => {
    const days = this.days(), mx = Math.max(1, ...days.map((x) => x.v)), tk = toDayKey(new Date());
    return days.map(({ d, key, v }) => {
      const fut = isFuture(d);
      return {
        key, fut, today: key === tk,
        title: `${shortDay(d)}: ${pounds(v)}`,
        height: fut ? 0 : Math.max(v ? 3 : 1, (v / mx) * 100),
        label: d.getDate() % 5 === 1 ? arNum(d.getDate()) : '',
      };
    });
  });

  protected readonly eg = pounds;
}

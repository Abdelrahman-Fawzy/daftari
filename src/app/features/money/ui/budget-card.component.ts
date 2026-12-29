import { Component, computed, inject, input } from '@angular/core';
import { arNum, percent } from '../../../core/utils/number.utils';
import { MoneyRepository } from '../data/money.repository';
import { pounds } from '../domain/money.rules';

/** "الميزانية بالتصنيف": a monthly limit per category, and whether it was passed [vMoney bud]. */
@Component({
  selector: 'section[appMoneyBudget]',
  host: { class: 'card' },
  template: `
    <h2>الميزانية بالتصنيف</h2><p class="note" style="margin:-6px 0 8px">اكتب حد لكل تصنيف في الشهر. المصاريف الثابتة بتتحسب في تصنيفها لوحدها أول ما تكتبها.</p>
    @if (summary(); as s) {<p class="bsum"><b class="bst" [class.over]="s.over">{{ s.text }}</b>{{ s.total }}</p>}
    @for (x of rows(); track x.n) {
      <div class="bud">
        <span class="t">{{ x.n }}<b class="bst" [class]="x.cls">{{ x.status }}</b>@if (x.d) {<small>صرفت {{ eg(x.s) }} · ثابت لسه ما اتدفعش {{ eg(x.d) }}</small>}</span>
        <input type="number" min="0" inputmode="numeric" [value]="x.b || ''" placeholder="الحد" [attr.aria-label]="'ميزانية ' + x.n"
               (change)="repo.setBudget(x.n, $any($event.target).value)">
        <div class="bar"><span [style.width.%]="x.width" [style.background]="x.color"></span></div>
      </div>
    }
  `,
})
export class BudgetCardComponent {
  protected readonly repo = inject(MoneyRepository);
  readonly monthKey = input.required<string>();

  protected readonly rows = computed(() =>
    this.repo.budget(this.monthKey()).map((x) => {
      const used = x.s + x.d, over = !!x.b && used > x.b, near = !over && !!x.b && used >= x.b * 0.8;
      const status = !x.b ? (used ? pounds(used) + '، من غير حد' : 'من غير حد')
        : over ? `عدّيت الحد بـ ${pounds(used - x.b)} (${pounds(used)} من ${pounds(x.b)})`
        : used === x.b ? `وصلت للحد بالظبط (${pounds(x.b)})`
        : `${near ? 'قرّبت من الحد' : 'ما عدّيتش الحد'}، فاضل ${pounds(x.b - used)} من ${pounds(x.b)}`;
      return {
        ...x, over, status,
        cls: 'bst ' + (over ? 'over' : near ? 'near' : x.b ? '' : 'no'),
        width: x.b ? Math.min(100, percent(used, x.b)) : used ? 100 : 0,
        color: over ? '#c2412d' : near ? 'var(--goldfill)' : x.b ? null : 'var(--line)',
      };
    }),
  );

  /** One line about all the limits, and how they compare to the month's amount. */
  protected readonly summary = computed(() => {
    const set = this.rows().filter((x) => x.b);
    if (!set.length) return null;
    const over = set.filter((x) => x.over).length, sum = set.reduce((a, x) => a + x.b, 0), amount = this.repo.plan(this.monthKey()).amount;
    return {
      over: over > 0,
      text: over ? `عدّيت الحد في ${arNum(over)} من ${arNum(set.length)}` : 'ما عدّيتش أي حد لحد دلوقتي',
      total: `مجموع الحدود ${pounds(sum)}` + (!amount ? '' : sum > amount ? `، وده أكتر من مبلغ الشهر بـ ${pounds(sum - amount)}` : ` من ${pounds(amount)} مبلغ الشهر`),
    };
  });

  protected readonly eg = pounds;
}

import { Component, computed, inject, input } from '@angular/core';
import { arNum, arNum1, percent } from '../../../core/utils/number.utils';
import { MoneyRepository } from '../data/money.repository';
import { pounds } from '../domain/money.rules';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** The numbers at the top of the money page: the amount to spend, spent, left, per day, sadaqa [vMoney kpis]. */
@Component({
  selector: 'section[appMoneySummary]',
  host: { class: 'card' },
  imports: [ZeroBadgeDirective],
  template: `
    <label class="mlim"><span><b>هتصرف كام في الشهر؟</b><small>اكتب المبلغ كله، مش لازم يكون مرتب. أي مصروف بينقص منه، وبيفضل للشهور الجاية لحد ما تغيّره.</small></span>
      <input type="number" min="0" step="any" inputmode="decimal" placeholder="مثلًا 15000" [value]="P().amount || ''" (change)="repo.setSpendingAmount(monthKey(), $any($event.target).value)"></label>
    <div class="kpis">
      <div><small>صرفت</small><span class="big">{{ ar(S().out) }}</span> {{ P().amount ? 'من ' + eg(P().amount) : 'جنيه' }}@if (P().amount) {<div class="bar"><span [style.width.%]="spentPct()" [style.background]="S().out > P().amount ? '#c2412d' : null"></span></div>}</div>
      <div><small>{{ P().left < 0 && P().amount ? 'عدّيت مبلغ الشهر بـ' : 'فاضل معاك' }}</small><span class="big" [style.color]="P().left < 0 ? 'var(--red)' : null">{{ ar(P().amount ? abs(P().left) : P().left) }}</span> جنيه@if (P().dueOut) {<br><small>منهم {{ eg(P().dueOut) }} ثابت لسه ما اتدفعش</small>}</div>
      @if (P().cur && P().known) {
        <div><small>تقدر تصرف في اليوم</small><span class="big">{{ ar(max0(P().perDay)) }}</span> جنيه<br><small>{{ P().spread ? 'مبلغ الشهر على ' + ar(P().spread) + ' يوم' : 'اللي فاضل على ' + ar(P().dl) + ' يوم لآخر الشهر' }}{{ P().dueOut ? '، بعد المصاريف الثابتة' : '' }}</small></div>
      }
      @if (S().inc || P().expIn) {
        <div><small>الدخل</small><span class="big">{{ ar(S().inc) }}</span> جنيه@if (P().expIn) {<br><small>ومستني {{ eg(P().expIn) }} دخل ثابت</small>}</div>
      }
      @if (S().sav) {<div><small>حوّشت</small><span class="big">{{ ar(S().sav) }}</span> جنيه</div>}
      <div><small>الصدقة</small><span class="big">{{ ar(S().sad) }}</span> من {{ ar(P().sadGoal) }}<div class="bar"><span [style.width.%]="sadPct()" style="background:var(--goldfill)"></span></div><small>هدفك {{ sadGoalText() }}٪ من {{ S().inc || P().expIn || !P().amount ? 'الدخل' : 'مبلغ الشهر' }}</small></div>
    </div>
  `,
})
export class MonthSummaryComponent {
  protected readonly repo = inject(MoneyRepository);
  readonly monthKey = input.required<string>();

  protected readonly P = computed(() => this.repo.plan(this.monthKey()));
  protected readonly S = computed(() => this.P().S);
  protected readonly spentPct = computed(() => Math.min(100, percent(this.S().out, this.P().amount)));
  protected readonly sadPct = computed(() => percent(Math.min(this.S().sad, this.P().sadGoal), this.P().sadGoal));
  protected readonly sadGoalText = computed(() => arNum1(this.repo.config().sad));

  protected readonly ar = arNum;
  protected readonly eg = pounds;
  protected readonly abs = Math.abs;
  protected readonly max0 = (n: number) => Math.max(0, n);
}

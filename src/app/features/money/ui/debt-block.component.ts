import { Component, computed, inject, input, output } from '@angular/core';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { percent } from '../../../core/utils/number.utils';
import { fromDayKey, todayKey } from '../../../core/utils/date.utils';
import { MoneyRepository } from '../data/money.repository';
import { Debt } from '../domain/money.models';
import { pounds, shortDay } from '../domain/money.rules';
import { readForm } from './form-values';

/** What is still unpaid of a debt. */
export const debtRemaining = (d: Debt) => Math.max(0, d.amt - (d.paid || 0));

/** One open debt with "paid a part" / "paid all" [dbRow]. */
@Component({
  selector: 'div[appDebtBlock]',
  host: { class: 'bk' },
  imports: [RowActionsComponent],
  template: `
    <div class="bkh"><div><b data-u>{{ d().who }}</b><small>@if (d().note) {<span data-u>{{ d().note }}</span> · }@if (d().due) {الميعاد {{ dueText() }}@if (late()) { <span class="late">فات</span>}} @else {من غير ميعاد}</small></div><span [class]="'amt ' + (d().dir === 'me' ? 'in' : 'out')">{{ eg(remaining()) }}</span></div>
    @if (d().paid) {
      <div class="bar"><span [style.width.%]="paidPct()"></span></div><div class="bkm">اتسدد {{ eg(d().paid) }} من {{ eg(d().amt) }}</div>
    }
    <form class="add" data-f="dbpart" (submit)="payPart($event)"><input type="number" name="amt" min="0" step="any" inputmode="decimal" placeholder="جزء اتسدد" aria-label="المبلغ اللي اتسدد" style="flex:1 1 90px;min-width:0"><button class="btn ghost">سجّل</button><button type="button" class="btn ghost" (click)="repo.markDebtDone(d())">اتسدد كله</button><app-row-actions [name]="d().who" (edit)="edit.emit()" (remove)="repo.remove(d().k, d().who)" /></form>
  `,
})
export class DebtBlockComponent {
  protected readonly repo = inject(MoneyRepository);
  readonly d = input.required<Debt>();
  /** ✎ (the card opens the form). */
  readonly edit = output<void>();

  protected readonly remaining = computed(() => debtRemaining(this.d()));
  protected readonly dueText = computed(() => shortDay(fromDayKey(this.d().due)));
  protected readonly late = computed(() => this.d().due < todayKey());
  protected readonly paidPct = computed(() => percent(this.d().paid, this.d().amt));

  protected payPart(e: Event): void {
    const { form, v } = readForm(e);
    if (this.repo.payDebtPart(this.d().k, v['amt'])) form.reset();
  }

  protected readonly eg = pounds;
}

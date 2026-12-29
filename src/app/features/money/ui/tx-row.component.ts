import { Component, computed, inject, input, signal } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { fromDayKey } from '../../../core/utils/date.utils';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { MoneyRepository } from '../data/money.repository';
import { Transaction } from '../domain/money.models';
import { shortDay } from '../domain/money.rules';
import { TxFormComponent } from './tx-form.component';

/** One transaction line with its edit and delete buttons [txRow]. */
@Component({
  selector: 'div[appTxRow]',
  host: { class: 'row' },
  imports: [RowActionsComponent, SheetComponent, TxFormComponent],
  template: `
    <span class="t"><span data-u>{{ label() }}</span>@if (tx().note) { · <span data-u>{{ tx().note }}</span>}<small>{{ date() }}</small></span>
    <span [class]="'amt ' + kind()">{{ sign() }}{{ amount() }}</span>
    <app-row-actions [name]="label()" (edit)="editing.set(true)" (remove)="repo.removeTx(tx())" />
    <app-sheet title="عدّل العملية" [(open)]="editing">
      @if (editing()) {<form appTxForm [tx]="tx()" [dayKey]="tx().date" (saved)="editing.set(false)"></form>}
    </app-sheet>
  `,
})
export class TxRowComponent {
  protected readonly repo = inject(MoneyRepository);
  readonly tx = input.required<Transaction>();
  protected readonly editing = signal(false);

  protected readonly label = computed(() => (this.tx().type === 'save' ? 'ادخار' : this.tx().cat || ''));
  protected readonly date = computed(() => shortDay(fromDayKey(this.tx().date)));
  protected readonly sign = computed(() => (this.tx().type === 'in' ? '+' : '−'));
  protected readonly kind = computed(() => (this.tx().type === 'in' ? 'in' : this.tx().type === 'save' ? 'sv' : 'out'));
  protected readonly amount = computed(() => arNum(this.tx().amt));
}

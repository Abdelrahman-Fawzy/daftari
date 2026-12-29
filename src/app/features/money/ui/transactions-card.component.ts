import { Component, computed, inject, input, signal } from '@angular/core';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { MoneyRepository } from '../data/money.repository';
import { ofMonth } from '../domain/money.rules';
import { TxFormComponent } from './tx-form.component';
import { TxRowComponent } from './tx-row.component';

/** "العمليات": every transaction of the month, newest first, and adding a new one. */
@Component({
  selector: 'section[appMoneyTransactions]',
  host: { class: 'card' },
  imports: [AddButtonComponent, SheetComponent, TxFormComponent, TxRowComponent, ArNumPipe],
  template: `
    <h2>العمليات <small>{{ list().length | arNum }}</small><button appAdd="سجّل مصروف أو دخل" (click)="adding.set(true)"></button></h2>
    <app-sheet title="مصروف أو دخل" [(open)]="adding">
      @if (adding()) {<form appTxForm [dayKey]="dayKey()" (saved)="adding.set(false)"></form>}
    </app-sheet>
    @for (x of list(); track x.k) {
      <div appTxRow [tx]="x"></div>
    } @empty {
      <div class="empty">مفيش حاجة متسجلة الشهر ده. دوس + وسجّل أول مصروف.</div>
    }
  `,
})
export class TransactionsCardComponent {
  private readonly repo = inject(MoneyRepository);
  readonly monthKey = input.required<string>();
  /** Default date of a new entry: the day being recorded. */
  readonly dayKey = input.required<string>();
  protected readonly adding = signal(false);

  protected readonly list = computed(() =>
    [...ofMonth(this.repo.transactions(), this.monthKey())].sort(
      (x, y) => y.date.localeCompare(x.date) || (y.t || 0) - (x.t || 0),
    ),
  );
}

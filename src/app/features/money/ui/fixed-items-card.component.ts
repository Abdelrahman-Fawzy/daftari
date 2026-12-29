import { Component, inject, input, signal } from '@angular/core';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { MoneyRepository } from '../data/money.repository';
import { FixedItem } from '../domain/money.models';
import { FixedItemFormComponent } from './fixed-item-form.component';

/** "المصاريف والدخل الثابت": rent, bills... ticked each month when paid [vMoney fx]. */
@Component({
  selector: 'section[appMoneyFixed]',
  host: { class: 'card' },
  imports: [AddButtonComponent, RowActionsComponent, SheetComponent, FixedItemFormComponent, ArNumPipe],
  template: `
    <h2>المصاريف والدخل الثابت<button appAdd="مصروف أو دخل ثابت" (click)="adding.set(true)"></button></h2><p class="note" style="margin:-6px 0 6px">الإيجار والنت والاشتراكات وأي دخل ثابت. المصروف بيتحسب في ميزانية تصنيفه على طول، وعلّم عليه كل شهر لما يتدفع.</p>
    @for (x of repo.fixedItems(); track x.k) {
      @let paid = !!repo.paidOf(x, monthKey());
      @let isIn = x.type === 'in';
      <div class="row">
        <span class="t"><span data-u>{{ x.name }}</span><small>يوم {{ x.day || 1 | arNum }} · <span data-u>{{ x.cat }}</span></small></span>
        <span [class]="'amt ' + (isIn ? 'in' : 'out')">{{ isIn ? '+' : '−' }}{{ x.amt | arNum }}</span>
        <button class="chip" [class.on]="paid" style="cursor:pointer" [attr.aria-pressed]="paid" (click)="repo.togglePaid('fixed', x.k, monthKey())">{{ paid ? (isIn ? 'اتقبض ✓' : 'اتدفع ✓') : (isIn ? 'قبضت' : 'دفعت') }}</button>
        <app-row-actions [name]="x.name" (edit)="editing.set(x)" (remove)="repo.remove(x.k, x.name)" />
      </div>
    } @empty {
      <div class="empty">مفيش حاجة ثابتة لسه.</div>
    }
    <app-sheet title="مصروف أو دخل ثابت" [(open)]="adding">
      @if (adding()) {<form appFixedItemForm [monthKey]="monthKey()" (saved)="adding.set(false)"></form>}
    </app-sheet>
    <app-sheet title="عدّل الثابت" [open]="!!editing()" (openChange)="!$event && editing.set(null)">
      @if (editing(); as x) {<form appFixedItemForm [item]="x" [monthKey]="monthKey()" (saved)="editing.set(null)"></form>}
    </app-sheet>
  `,
})
export class FixedItemsCardComponent {
  protected readonly repo = inject(MoneyRepository);
  readonly monthKey = input.required<string>();

  protected readonly adding = signal(false);
  /** The item in the edit popup. */
  protected readonly editing = signal<FixedItem | null>(null);
}

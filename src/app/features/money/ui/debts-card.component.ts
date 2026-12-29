import { Component, computed, inject } from '@angular/core';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { sheetState } from '../../../shared/components/sheet/sheet-state';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { MoneyRepository } from '../data/money.repository';
import { Debt } from '../domain/money.models';
import { pounds } from '../domain/money.rules';
import { DebtBlockComponent, debtRemaining } from './debt-block.component';
import { readForm } from './form-values';

/** "الديون والسلف": owed to me, owed by me, and the paid ones [vMoney dbs]. */
@Component({
  selector: 'section[appMoneyDebts]',
  host: { class: 'card' },
  imports: [AddButtonComponent, RowActionsComponent, SheetComponent, ArNumPipe, DebtBlockComponent],
  template: `
    <h2>الديون والسلف<button appAdd="دين أو سلفة" (click)="form.add()"></button></h2>
    <h3 class="msh">ليا عند الناس <small>{{ eg(total(toMe())) }}</small></h3>
    @for (d of toMe(); track d.k) { <div appDebtBlock [d]="d" (edit)="form.edit(d)"></div> } @empty { <div class="empty">مفيش.</div> }
    <h3 class="msh">عليا للناس <small>{{ eg(total(onMe())) }}</small></h3>
    @for (d of onMe(); track d.k) { <div appDebtBlock [d]="d" (edit)="form.edit(d)"></div> } @empty { <div class="empty">مفيش. الحمد لله.</div> }
    @if (done().length) {
      <details style="margin-top:10px"><summary class="note" style="cursor:pointer">اتسددت ({{ done().length | arNum }})</summary>
        @for (d of done(); track d.k) {
          <div class="row"><span class="t"><span data-u>{{ d.who }}</span><small>{{ d.dir === 'me' ? 'كان ليا' : 'كان عليا' }} {{ eg(d.amt) }}</small></span><app-row-actions [name]="d.who" (edit)="form.edit(d)" (remove)="repo.remove(d.k, d.who)" /></div>
        }
      </details>
    }
    <app-sheet [title]="form.item() ? 'عدّل الدين' : 'دين أو سلفة'" [open]="form.isOpen()" (openChange)="form.change($event)">
      @if (form.isOpen()) {
        @let x = form.item();
        <form class="bform" (submit)="save($event)">
          <div class="cfg"><label class="fld"><span>مين؟</span><input type="text" name="who" [value]="x?.who || ''" required maxlength="40"></label><label class="fld"><span>المبلغ</span><input type="number" name="amt" min="1" step="any" inputmode="decimal" [value]="x?.amt ?? ''" required></label></div>
          <div class="cfg"><label class="fld"><span>ليا ولا عليا</span><select name="dir"><option value="me">ليا عنده</option><option value="on" [selected]="x?.dir === 'on'">عليا ليه</option></select></label><label class="fld"><span>ميعاد السداد (اختياري)</span><input type="date" name="due" [value]="x?.due || ''"></label></div>
          @if (x) {<label class="fld"><span>اتسدد منه كام؟</span><input type="number" name="paid" min="0" step="any" inputmode="decimal" [value]="x.paid || 0"></label>}
          <label class="fld"><span>ملاحظة (اختياري)</span><input type="text" name="note" [value]="x?.note || ''" maxlength="60"></label>
          <button class="btn">{{ x ? 'احفظ' : 'ضيف' }}</button>
        </form>
      }
    </app-sheet>
  `,
})
export class DebtsCardComponent {
  protected readonly repo = inject(MoneyRepository);
  protected readonly form = sheetState<Debt>();

  protected readonly toMe = computed(() => this.repo.debts().filter((d) => !d.done && d.dir === 'me'));
  protected readonly onMe = computed(() => this.repo.debts().filter((d) => !d.done && d.dir === 'on'));
  protected readonly done = computed(() => this.repo.debts().filter((d) => d.done));

  protected total(list: Debt[]): number {
    return list.reduce((s, d) => s + debtRemaining(d), 0);
  }

  protected save(e: Event): void {
    const { v } = readForm(e), x = this.form.item();
    if (x) this.repo.editDebt(x.k, v);
    else this.repo.addDebt(v);
    this.form.close();
  }

  protected readonly eg = pounds;
}

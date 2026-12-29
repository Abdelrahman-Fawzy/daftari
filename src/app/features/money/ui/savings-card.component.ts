import { Component, computed, inject } from '@angular/core';
import { arNum, percent } from '../../../core/utils/number.utils';
import { formatMonth, fromDayKey, toMonthKey } from '../../../core/utils/date.utils';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { sheetState } from '../../../shared/components/sheet/sheet-state';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { MoneyRepository } from '../data/money.repository';
import { SavingGoal } from '../domain/money.models';
import { monthDiff, pounds } from '../domain/money.rules';
import { readForm } from './form-values';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** "أهداف الادخار": goals with progress and how much to save per month [vMoney svs]. */
@Component({
  selector: 'section[appMoneySavings]',
  host: { class: 'card' },
  imports: [ZeroBadgeDirective, AddButtonComponent, RowActionsComponent, SheetComponent],
  template: `
    <h2>أهداف الادخار<button appAdd="هدف ادخار جديد" (click)="form.add()"></button></h2>
    @for (x of goals(); track x.g.k) {
      <div class="bk">
        <div class="bkh"><div><b data-u>{{ x.g.name }}</b><small>{{ eg(x.s) }} من {{ eg(x.g.target) }}@if (x.g.due) { · لحد {{ x.dueText }}}</small></div><span class="big" style="font-size:26px">{{ ar(x.p) }}٪</span></div>
        <div class="bar"><span [style.width.%]="x.p" style="background:var(--goldfill)"></span></div>
        <div class="bkm">{{ x.message }}</div>
        <form class="add" data-f="svadd" (submit)="addTo($event, x.g.k)"><input type="number" name="amt" min="0" step="any" inputmode="decimal" placeholder="حوّشت كام؟" aria-label="المبلغ" required style="flex:1 1 120px"><button class="btn">حوّش</button><app-row-actions [name]="x.g.name" (edit)="form.edit(x.g)" (remove)="repo.remove(x.g.k, x.g.name)" /></form>
      </div>
    } @empty {
      <div class="empty">ضيف حاجة نفسك توصلها: عمرة، عربية، جهاز…</div>
    }
    <app-sheet [title]="form.item() ? 'عدّل هدف الادخار' : 'هدف ادخار جديد'" [open]="form.isOpen()" (openChange)="form.change($event)">
      @if (form.isOpen()) {
        @let x = form.item();
        <form class="bform" (submit)="save($event)"><label class="fld"><span>الهدف</span><input type="text" name="name" [value]="x?.name || ''" placeholder="عمرة، عربية، جهاز…" required maxlength="40"></label>
          <div class="cfg"><label class="fld"><span>المبلغ المطلوب</span><input type="number" name="target" min="1" step="any" inputmode="decimal" [value]="x?.target ?? ''" required></label><label class="fld"><span>الميعاد (اختياري)</span><input type="month" name="due" [value]="x?.due || ''"></label></div>
          <button class="btn">{{ x ? 'احفظ' : 'ضيف' }}</button></form>
      }
    </app-sheet>
  `,
})
export class SavingsCardComponent {
  protected readonly repo = inject(MoneyRepository);
  protected readonly form = sheetState<SavingGoal>();

  protected readonly goals = computed(() => {
    const thisMonth = toMonthKey(new Date());
    return this.repo.savingGoals().map((g) => {
      const s = this.repo.saved(g);
      const p = g.target ? Math.min(100, percent(s, g.target)) : 0;
      const monthsLeft = g.due ? monthDiff(thisMonth, g.due) + 1 : 0;
      const need = g.due && monthsLeft > 0 ? Math.max(0, (g.target - s) / monthsLeft) : 0;
      const message =
        s >= g.target ? 'وصلت لهدفك! 🎉'
        : need ? `محتاج تحوّش ${pounds(need)} في الشهر عشان توصل في ميعادك`
        : g.due && monthsLeft <= 0 ? 'الميعاد عدّى'
        : `فاضل ${pounds(g.target - s)}`;
      return { g, s, p, message, dueText: g.due ? formatMonth(fromDayKey(g.due)) : '' };
    });
  });

  protected addTo(e: Event, id: string): void {
    const { form, v } = readForm(e);
    if (this.repo.addToGoal(id, v['amt'])) form.reset();
  }

  protected save(e: Event): void {
    const { v } = readForm(e), x = this.form.item();
    if (x) this.repo.editSavingGoal(x.k, v);
    else this.repo.addSavingGoal(v);
    this.form.close();
  }

  protected readonly ar = arNum;
  protected readonly eg = pounds;
}

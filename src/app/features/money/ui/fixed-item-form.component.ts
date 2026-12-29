import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { MoneyRepository } from '../data/money.repository';
import { FixedItem } from '../domain/money.models';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../domain/money.rules';
import { readForm } from './form-values';

/** The form of a fixed expense or income: new, or edit when `item` is given. */
@Component({
  selector: 'form[appFixedItemForm]',
  host: { class: 'bform', 'data-f': 'fx', '(submit)': 'save($event)' },
  template: `
    @let x = item();
    <div class="cfg"><label class="fld"><span>الاسم</span><input type="text" name="name" [value]="x?.name || ''" placeholder="إيجار، كهربا، نت…" required maxlength="40"></label><label class="fld"><span>المبلغ</span><input type="number" name="amt" min="0" step="any" inputmode="decimal" [value]="x?.amt ?? ''" required></label></div>
    <div class="cfg"><label class="fld"><span>النوع</span><select name="kind" (change)="kind.set($any($event.target).value)"><option value="out" [selected]="kind() === 'out'">مصروف</option><option value="in" [selected]="kind() === 'in'">دخل</option></select></label><label class="fld"><span>{{ kind() === 'in' ? 'التصنيف' : 'من ميزانية' }}</span><select name="cat">@for (c of categories(); track c) {<option [selected]="c === x?.cat">{{ c }}</option>}</select></label></div>
    <label class="fld"><span>يوم كام في الشهر</span><input type="number" name="day" min="1" max="31" inputmode="numeric" [value]="x?.day ?? ''" placeholder="1"></label>
    <button class="btn">{{ x ? 'احفظ' : 'ضيف' }}</button>
  `,
})
export class FixedItemFormComponent {
  readonly item = input<FixedItem>();
  readonly monthKey = input.required<string>();
  readonly saved = output<void>();

  private readonly repo = inject(MoneyRepository);
  protected readonly kind = linkedSignal<'in' | 'out'>(() => (this.item()?.type === 'in' ? 'in' : 'out'));
  protected readonly categories = computed(() => (this.kind() === 'in' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES));

  protected save(e: Event): void {
    const { v } = readForm(e), x = this.item();
    if (!v['name'].trim()) return;
    if (x) this.repo.editFixed(x.k, v, this.monthKey());
    else this.repo.addFixed(v);
    this.saved.emit();
  }
}

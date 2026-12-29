import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { MoneyRepository } from '../data/money.repository';
import { Transaction } from '../domain/money.models';
import { categoriesFor } from '../domain/money.rules';
import { readForm } from './form-values';

/**
 * The "مصروف أو دخل" form [txForm].
 * quick = the small form of the today card: always an expense, no type switch, no date field.
 */
@Component({
  selector: 'form[appTxForm]',
  host: { class: 'bform', 'data-f': 'tx', '(submit)': 'save($event)' },
  template: `
    @let x = tx();
    @if (!quick() && x?.type !== 'save') {
      <div class="seg" role="tablist" style="margin:0">
        <button type="button" role="tab" [attr.aria-selected]="type() === 'out'" [class.on]="type() === 'out'" (click)="entryType.set('out')">مصروف</button>
        <button type="button" role="tab" [attr.aria-selected]="type() === 'in'" [class.on]="type() === 'in'" (click)="entryType.set('in')">دخل</button>
      </div>
    }
    <input type="hidden" name="type" [value]="type()">
    <div class="cfg">
      <input type="number" name="amt" min="0" step="any" inputmode="decimal" placeholder="المبلغ بالجنيه" aria-label="المبلغ" [attr.value]="x?.amt ?? null" required>
      @if (x?.type !== 'save') {
        <select name="cat" aria-label="التصنيف">
          @for (c of categories(); track c) { <option [attr.selected]="c === x?.cat ? '' : null">{{ c }}</option> }
        </select>
      }
    </div>
    <div class="cfg">
      <input type="text" name="note" maxlength="60" [attr.value]="x?.note || null" [disabled]="x?.type === 'save'" placeholder="ملاحظة (اختياري)" aria-label="ملاحظة">
      @if (quick()) {
        <input type="hidden" name="date" [value]="dayKey()"><button class="btn">سجّل</button>
      } @else {
        <input type="date" name="date" [attr.value]="x?.date ?? dayKey()" aria-label="التاريخ">
      }
    </div>
    @if (!quick()) { <button class="btn">{{ x ? 'احفظ' : 'سجّل' }}</button> }
  `,
})
export class TxFormComponent {
  private readonly repo = inject(MoneyRepository);

  /** Default date of the entry. */
  readonly dayKey = input.required<string>();
  readonly quick = input(false);
  /** Given = edit this one. */
  readonly tx = input<Transaction>();
  /** Emitted after a successful save (the parent closes its popup). */
  readonly saved = output<void>();

  /** مصروف / دخل switch [mType]. Changing it keeps the popup open. */
  protected readonly entryType = linkedSignal<'out' | 'in'>(() => (this.tx()?.type === 'in' ? 'in' : 'out'));
  protected readonly type = computed(() => (this.quick() ? 'out' : this.entryType()));
  protected readonly categories = computed(() => {
    const list = categoriesFor(this.type()), x = this.tx();
    // A category the app gave (جمعية, زكاة) is not on the list.
    return x?.cat && x.type === this.type() && !list.includes(x.cat) ? [x.cat, ...list] : list;
  });

  protected save(e: Event): void {
    const { form, v } = readForm(e);
    const x = this.tx();
    if (!(x ? this.repo.editTx(x.k, v) : this.repo.addFromForm(v, this.dayKey()))) return;
    form.reset();
    this.saved.emit();
  }
}

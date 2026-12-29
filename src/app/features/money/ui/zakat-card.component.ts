import { Component, computed, inject } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { sheetState } from '../../../shared/components/sheet/sheet-state';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { MoneyRepository } from '../data/money.repository';
import { HijriDate, ZakatAsset } from '../domain/money.models';
import { pounds } from '../domain/money.rules';
import {
  HIJRI_MONTHS, ZAKAT_FIELDS, ZakatNumberField, calculateZakat, dayWithYear, fromHijri, hijriText, toHijri,
} from '../domain/zakat';
import { readForm } from './form-values';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** Hijri year without the thousands separator: "١٤٤٨". */
const hijriYear = (y: number) => arNum(y).replace(/٬/g, '');

/** "حاسبة الزكاة" + assets + the sadaqa goal [vMoney zakat part]. */
@Component({
  selector: 'section[appMoneyZakat]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  imports: [ZeroBadgeDirective, AddButtonComponent, RowActionsComponent, SheetComponent],
  template: `
    <h2>حاسبة الزكاة</h2>
    <div class="cfg zk">
      @for (f of fields; track f[0]) {
        <label class="fld"><span>{{ f[1] }}</span><input type="number" min="0" step="any" inputmode="decimal" [value]="z().z[f[0]] || ''" [attr.placeholder]="placeholder(f[0])" (change)="repo.setZakatField(f[0], $any($event.target).value)"></label>
      }
      <div class="fld hfld" role="group" aria-label="تاريخ ما فلوسك وصلت النصاب بالهجري"><span>تاريخ ما فلوسك وصلت النصاب (هجري)</span>
        <div class="hdate">
          <select aria-label="اليوم" (change)="setHawl('d', $event)"><option value="">اليوم</option>@for (d of days; track d) {<option [value]="d" [selected]="hh()?.d === d">{{ ar(d) }}</option>}</select>
          <select aria-label="الشهر" (change)="setHawl('m', $event)"><option value="">الشهر</option>@for (n of months; track $index) {<option [value]="$index + 1" [selected]="hh()?.m === $index + 1">{{ n }}</option>}</select>
          <select aria-label="السنة" (change)="setHawl('y', $event)"><option value="">السنة</option>@for (y of years(); track y) {<option [value]="y" [selected]="hh()?.y === y">{{ year(y) }} هـ</option>}</select>
        </div>
        @if (hh(); as h) {
          <div class="hshow"><b>{{ ar(h.d) }} {{ months[h.m - 1] }} {{ year(h.y) }} هـ</b><small>يوافق {{ hawlGregorian() }}</small></div>
        }
      </div>
    </div>
    <div class="kpis" style="margin-top:14px">
      <div><small>النصاب (٨٥ جرام عيار ٢٤)</small><span class="big">{{ z().p24 ? ar(z().nisab) : '—' }}</span>@if (z().p24) { جنيه} @else {<br><small>اكتب سعر الدهب</small>}</div>
      <div><small>المال اللي عليه زكاة</small><span class="big">{{ ar(z().w) }}</span> جنيه@if (z().gv) {<br><small>منهم دهب {{ eg(z().gv) }}</small>}</div>
      <div><small>الزكاة (٢.٥٪)</small><span class="big" style="color:var(--acc)">{{ ar(z().due) }}</span> جنيه<br><small>{{ !z().p24 ? '' : z().due ? 'وصلت النصاب' : 'لسه ما وصلتش النصاب' }}</small></div>
      <div><small>ميعاد إخراجها</small><span class="big" style="font-size:20px;white-space:normal;display:block;line-height:1.3">{{ nextText() }}</span>@if (z().next) {<br><small>{{ nextNote() }}</small>}</div>
    </div>
    <h3 class="msh">الأصول <small>{{ z().as.length ? 'كل ممتلكاتك ' + eg(z().net) : '' }}</small><button appAdd="أصل جديد" (click)="form.add()"></button></h3>
    @for (x of z().as; track $index) {
      <div class="row"><span class="t"><span data-u>{{ x.name }}</span><small>{{ x.use === 'trade' ? 'للبيع أو التجارة · عليها زكاة' : 'استخدام شخصي · مالهاش زكاة' }}</small></span><span class="amt">{{ ar(x.val) }}</span><app-row-actions [name]="x.name" (edit)="form.edit({ x, i: $index })" (remove)="repo.removeZakatAsset($index)" /></div>
    } @empty {
      <div class="empty">ضيف العربية والشقة والأرض وأي حاجة تملكها.</div>
    }
    <app-sheet [title]="form.item() ? 'عدّل الأصل' : 'أصل جديد'" [open]="form.isOpen()" (openChange)="form.change($event)">
      @if (form.isOpen()) {
        @let a = form.item()?.x;
        <form class="bform" (submit)="saveAsset($event)">
          <label class="fld"><span>الأصل</span><input type="text" name="name" [value]="a?.name || ''" placeholder="عربية، شقة، أرض…" required maxlength="40"></label>
          <div class="cfg"><label class="fld"><span>قيمته بالجنيه</span><input type="number" name="val" min="0" step="any" inputmode="decimal" [value]="a?.val ?? ''" required></label><label class="fld"><span>نوعه</span><select name="use"><option value="own">استخدام شخصي</option><option value="trade" [selected]="a?.use === 'trade'">للبيع أو التجارة</option></select></label></div>
          <button class="btn">{{ a ? 'احفظ' : 'ضيف' }}</button>
        </form>
      }
    </app-sheet>
    <p class="note">العربية والشقة اللي بتستخدمهم مالهمش زكاة. اللي عليه زكاة بقيمته هو الأصل اللي شاريه عشان تبيعه. ولو مأجّر شقة، الزكاة على الإيجار اللي بيتجمع معاك مش على قيمة الشقة، وده بيدخل لوحده في الكاش.</p>
    @if (z().due) {
      <div class="add" style="margin-top:12px"><button class="btn" (click)="repo.payZakat()">طلّعت الزكاة ({{ eg(z().due) }})</button></div>
    }
    <p class="note">حساب تقريبي على رأي الجمهور. لو عندك تجارة أو حالة خاصة اسأل حد متخصص. لما تطلّعها بتتسجل مصروف «زكاة» وميعاد السنة الجاية بيتحسب لوحده.</p>
    <div class="cfg" style="margin-top:10px;max-width:420px"><label class="fld"><span>هدف الصدقة (٪ من الدخل)</span><input type="number" min="0" max="100" step="0.5" [value]="repo.config().sad" (change)="repo.setSadaqaGoal($any($event.target).value)"></label></div>
  `,
})
export class ZakatCardComponent {
  protected readonly repo = inject(MoneyRepository);
  /** The asset being edited and its place in the list. */
  protected readonly form = sheetState<{ x: ZakatAsset; i: number }>();

  protected readonly z = computed(() => calculateZakat(this.repo.zakat()));
  protected readonly hh = computed(() => this.z().hh);

  protected readonly fields = ZAKAT_FIELDS;
  protected readonly months = HIJRI_MONTHS;
  protected readonly days = Array.from({ length: 30 }, (_, i) => i + 1);

  /** This hijri year +1 down to 5 years back, plus the saved year if older. */
  protected readonly years = computed(() => {
    const cy = (toHijri(new Date()) || { y: 1448 }).y, ys: number[] = [];
    for (let y = cy + 1; y >= cy - 5; y--) ys.push(y);
    const h = this.hh();
    if (h && !ys.includes(h.y)) ys.push(h.y);
    return ys;
  });

  protected readonly hawlGregorian = computed(() => {
    const h = this.hh();
    return h ? dayWithYear(fromHijri(h.y, h.m, h.d)) : '';
  });
  protected readonly nextText = computed(() => (this.z().next ? hijriText(this.z().next!) : '—'));
  protected readonly nextNote = computed(() => {
    const n = this.z().next;
    return !n ? '' : n <= new Date() ? 'جه ميعادها' : 'يوافق ' + dayWithYear(n);
  });

  /** Gold price computed from the other karat when only one is typed. */
  protected placeholder(f: ZakatNumberField): string | null {
    const z = this.z();
    if (f === 'p24' && !z.z.p24 && z.p24) return `${Math.round(z.p24)} (محسوب من 21)`;
    if (f === 'p21' && !z.z.p21 && z.p21) return `${Math.round(z.p21)} (محسوب من ٢٤)`;
    return null;
  }

  protected setHawl(part: keyof HijriDate, e: Event): void {
    this.repo.setHawlPart(part, (e.target as HTMLSelectElement).value);
  }

  protected saveAsset(e: Event): void {
    const { v } = readForm(e), o = this.form.item();
    if (o) this.repo.editZakatAsset(o.i, v);
    else this.repo.addZakatAsset(v);
    this.form.close();
  }

  protected readonly ar = arNum;
  protected readonly year = hijriYear;
  protected readonly eg = pounds;
}

import { Component, DestroyRef, ElementRef, computed, effect, inject, signal } from '@angular/core';
import { SettingsService } from '../../../../core/settings/settings.service';
import { todayKey } from '../../../../core/utils/date.utils';
import { parseNumber } from '../../../../core/utils/number.utils';
import { ArNumPipe } from '../../../../shared/pipes/ar-num.pipe';
import { QadaService } from '../../data/qada.service';
import { PRAYERS, PrayerId } from '../../domain/prayer.rules';
import { QadaInput, daysCount, prayersCount, qadaDays } from '../../domain/qada';

const EMPTY: QadaInput = { cal: 'g', y: 0, m: 0, d: 0, ex: 0, ps: PRAYERS.map(([p]) => p) };

/** "احسب اللي عليك": a period in years, months and days, or between two dates, into a number of prayers. */
@Component({
  selector: 'section[appQadaCalculatorCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  imports: [ArNumPipe],
  template: `
    @let v = form();
    <h2>{{ qada.editing() ? 'عدّل الفترة' : 'احسب اللي عليك' }} <small>فترة ماكنتش بتصلي فيها</small></h2>
    <div class="seg">
      <button type="button" [class.on]="!byDates()" [attr.aria-pressed]="!byDates()" (click)="byDates.set(false)">بالمدة</button>
      <button type="button" [class.on]="byDates()" [attr.aria-pressed]="byDates()" (click)="byDates.set(true)">من تاريخ لتاريخ</button>
    </div>
    <form (submit)="add($event)">
      @if (byDates()) {
        <div class="cfg">
          <label class="fld"><span>من يوم</span><input type="date" [max]="today" [value]="v.from ?? ''" (change)="set({ from: $any($event.target).value })"></label>
          <label class="fld"><span>لحد يوم</span><input type="date" [max]="today" [value]="v.to ?? ''" (change)="set({ to: $any($event.target).value })"></label>
        </div>
      } @else {
        <div class="cfg qdcal">
          <label class="fld"><span>سنين</span><input type="number" min="0" max="80" inputmode="numeric" placeholder="صفر" [value]="v.y || ''" (input)="set({ y: num($event, 80) })"></label>
          <label class="fld"><span>شهور</span><input type="number" min="0" max="999" inputmode="numeric" placeholder="صفر" [value]="v.m || ''" (input)="set({ m: num($event, 999) })"></label>
          <label class="fld"><span>أيام</span><input type="number" min="0" max="9999" inputmode="numeric" placeholder="صفر" [value]="v.d || ''" (input)="set({ d: num($event, 9999) })"></label>
        </div>
        <div class="cfg" style="margin-top:10px">
          <label class="fld"><span>السنين والشهور</span><select (change)="set({ cal: $any($event.target).value })"><option value="g" [selected]="v.cal === 'g'">ميلادي</option><option value="h" [selected]="v.cal === 'h'">هجري</option></select></label>
        </div>
      }
      @if (!male()) {
        <div class="cfg" style="margin-top:10px">
          <label class="fld"><span>أيام العذر في الشهر</span><input type="number" min="0" max="15" inputmode="numeric" placeholder="صفر" [value]="v.ex || ''" (input)="set({ ex: num($event, 15) })"></label>
        </div>
        <p class="note">أيام الحيض مش بتتقضي، فبتتشال من الحساب.</p>
      }
      <h3 class="sh3">الصلوات اللي فاتتك</h3>
      <div class="chips">
        @for (p of prayers; track p[0]) {
          <button type="button" class="chip" [class.sel]="v.ps.includes(p[0])" [attr.aria-pressed]="v.ps.includes(p[0])" (click)="togglePrayer(p[0])">{{ p[1] }}</button>
        }
      </div>
      <div class="qdres" aria-live="polite">
        @if (days() && v.ps.length) {
          <b>{{ prayersText(days() * v.ps.length) }}</b>
          <small>{{ daysText(days()) }} × {{ v.ps.length | arNum }} في اليوم</small>
        } @else {
          <small>{{ hint() }}</small>
        }
      </div>
      <div class="add"><button class="btn" [disabled]="!days() || !v.ps.length">{{ qada.editing() ? 'احفظ التعديل' : 'ضيفها على اللي عليك' }}</button>@if (qada.editing()) {<button type="button" class="btn ghost" (click)="qada.editing.set(null)">إلغاء</button>}</div>
    </form>
    <p class="note">لو مش فاكر بالظبط، اكتب اللي يغلب على ظنك. الحساب من سن البلوغ، واللي قبله مش عليك. ولو عندك أكتر من فترة، ضيف كل واحدة لوحدها.</p>
  `,
})
export class QadaCalculatorCardComponent {
  protected readonly qada = inject(QadaService);
  protected readonly male = inject(SettingsService).isMale;
  protected readonly prayers = PRAYERS;
  protected readonly prayersText = prayersCount;
  protected readonly daysText = daysCount;
  protected readonly today = todayKey();

  protected readonly byDates = signal(false);
  protected readonly form = signal<QadaInput>(EMPTY);

  constructor() {
    const card = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let was = false;
    effect(() => {
      const x = this.qada.editing();
      if (x) {
        const { id: _, days: __, ...input } = x;
        this.byDates.set(!!x.from);
        this.form.set({ ...EMPTY, ...input });
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (was) this.form.set(EMPTY);
      was = !!x;
    });
    // Leaving the page leaves the edit too.
    inject(DestroyRef).onDestroy(() => this.qada.editing.set(null));
  }

  /** The form with only the fields of the chosen way. */
  private readonly input = computed<QadaInput>(() => {
    const v = this.form(), ex = this.male() ? 0 : v.ex;
    return this.byDates() ? { ...v, ex, cal: 'g', y: 0, m: 0, d: 0 } : { ...v, ex, from: undefined, to: undefined };
  });
  /** Dates not complete yet, or not possible, count as nothing. */
  protected readonly days = computed(() => {
    const x = this.input();
    if (this.byDates() && (!x.from || !x.to || x.to > this.today)) return 0;
    return qadaDays(x);
  });
  protected readonly hint = computed(() => {
    const v = this.form();
    if (!v.ps.length) return 'اختار صلاة واحدة على الأقل.';
    if (!this.byDates()) return 'اكتب المدة وهحسبلك عدد الصلوات.';
    return v.from && v.to ? 'التواريخ مش مظبوطة: «من» لازم يكون قبل «لحد»، ومش بعد النهارده.' : 'اختار التاريخين وهحسبلك عدد الصلوات.';
  });

  protected set(change: Partial<QadaInput>): void {
    this.form.update((v) => ({ ...v, ...change }));
  }

  protected num(e: Event, max: number): number {
    return Math.min(max, Math.max(0, Math.floor(parseNumber((e.target as HTMLInputElement).value) || 0)));
  }

  protected togglePrayer(p: PrayerId): void {
    const ps = this.form().ps;
    this.set({ ps: ps.includes(p) ? ps.filter((x) => x !== p) : [...ps, p] });
  }

  protected add(e: Event): void {
    e.preventDefault();
    if (!this.days()) return;
    const editing = this.qada.editing();
    if (editing) {
      this.qada.editPeriod(editing.id, this.input());
      return;
    }
    this.qada.addPeriod(this.input());
    this.form.set({ ...EMPTY, cal: this.form().cal, ex: this.form().ex });
  }
}

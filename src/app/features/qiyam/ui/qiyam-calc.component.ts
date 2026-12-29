import { Component, computed, inject, input, signal } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { ToastService } from '../../../core/ui/toast.service';
import { SURAH_AYAT, SURAH_NAMES } from '../../../shared/data/quran.data';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { QiyamRepository } from '../data/qiyam.repository';
import { QiyamUiState } from '../data/qiyam-ui.state';
import { PLAN_CHIPS, QiyamNight, READ_CHIPS, ayatText, countRange, planReading, toInt } from '../domain/qiyam';

/**
 * «احسب الآيات» inside the qiyam card:
 *  - planner: «عايز تقوم بكام آية؟» -> what to read;
 *  - chips of what was read, and a surah-to-surah range, added to the night.
 * Old: the <details class="qlcalc"> part of qlCard, qlPlan, and the qlpn / qlch / qladd / qlclr actions.
 */
@Component({
  selector: 'details[appQiyamCalc]',
  host: { class: 'qlcalc', '[attr.open]': 'ui.planTarget() ? "" : null' },
  imports: [ArNumPipe],
  template: `
    <summary>احسب الآيات</summary>
    <p class="note" style="margin-top:6px">عايز تقوم بكام آية؟ وأنا أقولك تصلي بإيه:</p>
    <div class="qlch">@for (c of planChips; track c[0]) {<button class="chip" [class.on]="ui.planTarget() === c[0]" (click)="togglePlan(c[0])">{{ ayat(c[0]) }} <small>{{ c[1] }}</small></button>}<input type="text" inputmode="numeric" class="qlpin" placeholder="عدد تاني" aria-label="عدد آيات تاني" [value]="otherTarget()" (change)="setPlanTarget($event)"></div>
    @if (plan(); as p) {
      <label class="fld qlpsf"><span>تبدأ من</span><select (change)="ui.planStart.set(+$any($event.target).value)"><option value="-1">تلقائي: لحد آخر المصحف</option>@for (n of surahs; track $index) {<option [value]="$index" [selected]="ui.planStart() === $index">{{ $index + 1 | arNum }}. {{ n }}</option>}</select></label>
      <div class="qlpl"><b>{{ p.text }}</b><small>{{ ayat(p.total) }} · لو صليتهم في {{ p.rakaat | arNum }} ركعة يبقى حوالي {{ ayat(p.perRakah) }} في الركعة</small><button class="chip" (click)="repo.addAyat(nightKey(), p.total)">صليتهم، ضيف {{ ayat(p.total) }} للعدد</button></div>
    }
    <hr class="qlsep">
    <p class="note" style="margin-top:6px">دوس على اللي قريته وهيتضاف للعدد:</p>
    <div class="qlch">@for (c of readChips; track c[0]) {<button class="chip" (click)="repo.addAyat(nightKey(), c[1])">{{ c[0] }} <small>+{{ c[1] | arNum }}</small></button>}@if (night().r) {<button class="chip" (click)="repo.addAyat(nightKey(), 7 * night().r)">الفاتحة × {{ night().r | arNum }} ركعات <small>+{{ 7 * night().r | arNum }}</small></button>}</div>
    <p class="note">أو من سورة لسورة:</p>
    <div class="qlrg"><label class="fld"><span>من سورة</span><select (change)="fromSurah.set(+$any($event.target).value)">@for (n of surahs; track $index) {<option [value]="$index" [selected]="fromSurah() === $index">{{ $index + 1 | arNum }}. {{ n }}</option>}</select></label><label class="fld"><span>آية</span><input type="text" inputmode="numeric" [value]="fromAyah()" (input)="fromAyah.set($any($event.target).value)"></label>
      <label class="fld"><span>لسورة</span><select (change)="pickToSurah(+$any($event.target).value)">@for (n of surahs; track $index) {<option [value]="$index" [selected]="toSurah() === $index">{{ $index + 1 | arNum }}. {{ n }}</option>}</select></label><label class="fld"><span>آية</span><input type="text" inputmode="numeric" [value]="toAyah()" (input)="toAyah.set($any($event.target).value)" [placeholder]="toPlaceholder()"></label>
      <button class="btn ghost" (click)="addRange()">ضيف</button></div>
  `,
})
export class QiyamCalcComponent {
  readonly nightKey = input.required<string>();
  readonly night = input.required<QiyamNight>();

  protected readonly repo = inject(QiyamRepository);
  protected readonly ui = inject(QiyamUiState);
  private readonly toast = inject(ToastService);

  protected readonly surahs = SURAH_NAMES;
  protected readonly planChips = PLAN_CHIPS;
  protected readonly readChips = READ_CHIPS;
  protected readonly ayat = ayatText;

  /* range form (old: [data-qls] / [data-qlx] fields) */
  protected readonly fromSurah = signal(0);
  protected readonly fromAyah = signal('1');
  protected readonly toSurah = signal(0);
  protected readonly toAyah = signal('');
  protected readonly toPlaceholder = signal('آخرها');

  /** The planner result, or null when no target. Old: qlPlan */
  protected readonly plan = computed(() => {
    const N = this.ui.planTarget();
    return N ? planReading(N, this.ui.planStart(), this.night().r) : null;
  });

  /** The "عدد تاني" box shows the target only when it is not one of the chips. */
  protected readonly otherTarget = computed(() => {
    const N = this.ui.planTarget();
    return N && !PLAN_CHIPS.some(([n]) => n === N) ? arNum(N) : '';
  });

  /** Old: the qlpn action (same chip again = close). */
  protected togglePlan(n: number): void {
    this.ui.planTarget.update((cur) => (cur === n ? null : n));
  }

  /** Old: the change listener on [data-qlpn]. Max = verses of the whole Quran. */
  protected setPlanTarget(e: Event): void {
    const v = toInt((e.target as HTMLInputElement).value);
    this.ui.planTarget.set(v > 0 ? Math.min(v, 6236) : null);
  }

  /** Old: the change listener on [data-qls="2"]: clear the end ayah and show the surah's last ayah. */
  protected pickToSurah(i: number): void {
    this.toSurah.set(i);
    this.toAyah.set('');
    this.toPlaceholder.set('آخرها (' + arNum(SURAH_AYAT[i]) + ')');
  }

  /** Old: the qladd action. The form resets afterwards, as the old re-render did. */
  protected addRange(): void {
    const n = countRange(this.fromSurah(), toInt(this.fromAyah()), this.toSurah(), toInt(this.toAyah()));
    if (n == null) {
      this.toast.show('البداية لازم تكون قبل النهاية');
      return;
    }
    this.repo.addAyat(this.nightKey(), n);
    this.fromSurah.set(0);
    this.fromAyah.set('1');
    this.toSurah.set(0);
    this.toAyah.set('');
    this.toPlaceholder.set('آخرها');
  }
}

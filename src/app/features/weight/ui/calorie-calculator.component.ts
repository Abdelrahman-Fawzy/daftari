import { Component, ElementRef, computed, inject, input, linkedSignal } from '@angular/core';
import { SettingsService } from '../../../core/settings/settings.service';
import { ToastService } from '../../../core/ui/toast.service';
import { arNum, parseNumber } from '../../../core/utils/number.utils';
import { WeightViewState } from '../data/weight-view-state.service';
import { WeightRepository } from '../data/weight.repository';
import { ACTIVITY_LEVELS, calculateCalories } from '../domain/calorie-calculator';
import { ar1, round1 } from '../domain/weight-plan';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/**
 * "احسبلي السعرات المناسبة ليا" inside «بياناتك» (old wKcard, wKcOut, kcEvent).
 * The result updates while typing; the fields are saved in "w-cfg" when a field changes.
 */
@Component({
  selector: 'details[appCalorieCalculator]',
  host: { class: 'wkc', id: 'wkc', '[open]': 'state.calculatorOpen()', '(toggle)': 'onToggle()' },
  imports: [ZeroBadgeDirective],
  template: `
    <summary>احسبلي السعرات المناسبة ليا</summary>
    <div class="cfg" (input)="read()" (change)="read(); saveFields()">
      <label class="fld"><span>النوع</span><select data-kc="sex"><option value="m" [selected]="sex() !== 'f'">ذكر</option><option value="f" [selected]="sex() === 'f'">أنثى</option></select></label>
      <label class="fld"><span>سنك</span><input type="number" min="12" max="100" inputmode="numeric" data-kc="age" [value]="c().age || ''" placeholder="مثلًا 30"></label>
      <label class="fld"><span>طولك (سم)</span><input type="number" min="100" max="230" inputmode="numeric" data-kc="height" [value]="c().height || ''" placeholder="مثلًا 175"></label>
      <label class="fld kca"><span>نشاطك في اليوم</span><select data-kc="act">
        @for (a of activities; track a[0]) {
          <option [value]="a[0]" [selected]="act() === a[0]">{{ a[1] }}</option>
        }
      </select></label>
    </div>
    <p class="note" style="margin:0 0 6px">بنحسب على وزنك دلوقتي ({{ ar1(kg()) }} كجم) وعلى خطتك (توصل {{ ar1(c().goal) }} كجم في {{ ar(c().weeks) }} أسبوع).</p>
    <div id="kcout">
      @if (result(); as R) {
        <div class="kpis kck"><div><small>جسمك بيحرق وهو مرتاح</small><span class="big">{{ ar(R.bmr) }}</span> سعر</div><div><small>بتحرق في يومك بنشاطك ده</small><span class="big">{{ ar(R.tdee) }}</span> سعر</div><div class="kct"><small>المفروض تاكل في اليوم</small><span class="big">{{ ar(R.t) }}</span> سعر</div></div>
        <p class="wnote">{{ R.lose ? 'ده هيخليك تنزل حوالي ' + ar1(round1(R.rate)) + ' كجم في الأسبوع.' : R.gain ? 'ده هيخليك تزوّد وزنك بهدوء.' : 'ده هيخليك تثبّت وزنك.' }}{{ R.cap ? ' خطتك أسرع من الآمن، فما نزلناش السعرات أكتر من كده. الأسلم تزوّد عدد الأسابيع.' : '' }}{{ R.low ? ' وما نزلناش عن أقل كمية أكل آمنة في اليوم.' : '' }}</p>
      } @else {
        <p class="note" style="margin:4px 0">اكتب سنك وطولك، والرقم هيطلعلك هنا.</p>
      }
    </div>
    <div class="chips"><button class="btn" (click)="use()">خلّي سعراتي كده</button></div>
    <p class="note">ده تقدير بمعادلة Mifflin–St Jeor، تبدأ بيه وتظبطه على حسب نزولك كل أسبوع. لو عندك حالة صحية، أو حامل أو مرضعة، اسأل دكتور أو أخصائي تغذية.</p>
  `,
})
export class CalorieCalculatorComponent {
  /** Current weight (kg) and planned kg per week. */
  readonly kg = input.required<number>();
  readonly perWeek = input.required<number>();

  private readonly repo = inject(WeightRepository);
  private readonly settings = inject(SettingsService);
  private readonly toast = inject(ToastService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly state = inject(WeightViewState);

  protected readonly ar = arNum;
  protected readonly ar1 = ar1;
  protected readonly round1 = round1;
  protected readonly activities = ACTIVITY_LEVELS;
  protected readonly c = this.repo.config;

  /** Field values while typing (reset from the saved config when it changes). */
  protected readonly sex = linkedSignal<'m' | 'f'>(() => this.c().sex || (this.settings.settings().sex === 'f' ? 'f' : 'm'));
  protected readonly act = linkedSignal(() => this.c().act || '1.375');
  private readonly age = linkedSignal(() => +(this.c().age ?? 0) || 0);
  private readonly height = linkedSignal(() => +this.c().height || 0);

  protected readonly result = computed(() =>
    calculateCalories({ s: this.sex(), age: this.age(), h: this.height(), w: this.kg(), act: +this.act() || 1.375, tp: this.perWeek() }),
  );

  /** Old wKcRead: take the values from the fields. */
  protected read(): void {
    const g = (n: string) => this.host.querySelector<HTMLInputElement>(`[data-kc="${n}"]`)!.value;
    this.sex.set(g('sex') === 'f' ? 'f' : 'm');
    this.age.set(parseNumber(g('age')) || 0);
    this.height.set(parseNumber(g('height')) || 0);
    this.act.set(String(+g('act') || 1.375));
  }

  /** Old 'change' listener on #wkc: remember the fields. */
  protected saveFields(): void {
    this.repo.patchSavedConfig({ sex: this.sex(), age: this.age(), height: this.height(), act: this.act() });
  }

  /** Old kcEvent 'kcuse': use the result as the daily calories. */
  protected use(): void {
    const R = this.result();
    if (!R) {
      this.toast.show('اكتب سنك وطولك الأول');
      return;
    }
    this.repo.patchSavedConfig({ sex: this.sex(), age: this.age(), height: this.height(), act: this.act(), kcal: R.t });
    this.toast.show(`سعراتك بقت ${arNum(R.t)} في اليوم، وخطة الأكل اتظبطت عليها`);
  }

  protected onToggle(): void {
    this.state.calculatorOpen.set((this.host as HTMLDetailsElement).open);
  }
}

import { Component, inject, input } from '@angular/core';
import { WeightViewState } from '../data/weight-view-state.service';
import { WeightRepository } from '../data/weight.repository';
import { WEIGHT_DEFAULTS, WeightConfig } from '../domain/weight-plan';
import { CalorieCalculatorComponent } from './calorie-calculator.component';

type NumberField = 'start' | 'goal' | 'water' | 'walk' | 'kcal' | 'weeks' | 'height';

/** «بياناتك»: the plan settings, saved on change (old vWeight fld(...) + the 'wc' change handler). */
@Component({
  selector: 'section[appWeightProfileCard]',
  imports: [CalorieCalculatorComponent],
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    <h2>بياناتك <small>تقدر تغيّرها في أي وقت</small></h2><div class="cfg">
      @for (f of fields; track f[0]) {
        <label class="fld"><span>{{ f[1] }}</span><input type="number" inputmode="decimal" [attr.step]="f[2]" min="0"
          [value]="f[0] === 'height' ? c()[f[0]] || '' : c()[f[0]]" (change)="setNumber(f[0], $any($event.target).value)"></label>
      }
      <label class="fld"><span>بداية الخطة</span><input type="date" [value]="c().startDate" (change)="setStartDate($any($event.target).value)"></label></div>
    <label class="cbx"><input type="checkbox" [checked]="c().gym" (change)="repo.setConfig({ gym: $any($event.target).checked })"><span>بدأت تمرين حديد (٤ أيام في الأسبوع)</span></label>
    <details appCalorieCalculator [kg]="kg()" [perWeek]="perWeek()"></details>
  `,
})
export class WeightProfileCardComponent {
  /** Current weight and planned kg per week (for the calorie calculator). */
  readonly kg = input.required<number>();
  readonly perWeek = input.required<number>();

  protected readonly repo = inject(WeightRepository);
  private readonly state = inject(WeightViewState);
  protected readonly c = this.repo.config;

  /** [field, label, step] in the old order. */
  protected readonly fields: Array<[NumberField, string, string]> = [
    ['start', 'الوزن الحالي (كجم)', '0.1'],
    ['goal', 'الوزن المستهدف (كجم)', '0.1'],
    ['water', 'مية في اليوم (لتر)', '0.5'],
    ['walk', 'مشي في اليوم (دقيقة)', '5'],
    ['kcal', 'سعرات في اليوم', '50'],
    ['weeks', 'مدة الخطة (أسابيع)', '1'],
    ['height', 'طولك (سم، اختياري)', '1'],
  ];

  /** Empty or wrong values keep the old number (height to 0, weeks to 1..104). */
  protected setNumber(f: NumberField, text: string): void {
    const x = parseFloat(text), bad = isNaN(x) || x <= 0;
    let val: number;
    if (f === 'height') val = bad ? 0 : x;
    else if (f === 'weeks') val = Math.max(1, Math.min(104, Math.round(bad ? WEIGHT_DEFAULTS.weeks : x)));
    else val = bad ? this.repo.config()[f] || WEIGHT_DEFAULTS[f] : x;
    if (f === 'weeks') this.state.gymWeek.set(null);
    this.repo.setConfig({ [f]: val } as Partial<WeightConfig>);
  }

  protected setStartDate(value: string): void {
    if (!value) return;
    this.state.gymWeek.set(null);
    this.repo.setConfig({ startDate: value });
  }
}

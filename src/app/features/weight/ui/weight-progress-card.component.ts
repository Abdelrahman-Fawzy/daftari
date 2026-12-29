import { Component, computed, inject } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { WeightRepository } from '../data/weight.repository';
import { ar1, bmiCategory, progressSummary, round1 } from '../domain/weight-plan';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** Current weight, lost, left, BMI, progress bar and pace notes (top of old vWeight). */
@Component({
  selector: 'section[appWeightProgressCard]',
  host: { class: 'card' },
  imports: [ZeroBadgeDirective],
  template: `
    <div class="kpis"><div><small>وزنك الحالي</small><span class="big">{{ ar1(s().cur) }}</span> كجم</div><div><small>اللي نزل</small><span class="big">{{ ar1(s().lost) }}</span> كجم</div><div><small>المتبقي للهدف</small><span class="big">{{ ar1(s().left) }}</span> كجم</div>
      @if (s().bmi; as b) {
        <div><small>مؤشر كتلة الجسم</small><span class="big">{{ ar1(round1(b.now)) }}</span> {{ bmiCategory(b.now) }}<br><small>عند هدفك: {{ ar1(round1(b.goal)) }} ({{ bmiCategory(b.goal) }})</small></div>
      }
    </div>
    <div class="bar" style="height:14px;margin-top:14px"><span [style.width.%]="s().prog"></span></div><p class="note" style="margin-top:6px">{{ ar(s().prog) }}٪ من الطريق لهدفك</p>
    @for (n of s().notes; track $index) {
      <p class="wnote">{{ n }}</p>
    }
  `,
})
export class WeightProgressCardComponent {
  private readonly repo = inject(WeightRepository);
  protected readonly ar = arNum;
  protected readonly ar1 = ar1;
  protected readonly round1 = round1;
  protected readonly bmiCategory = bmiCategory;
  protected readonly s = computed(() => progressSummary(this.repo.config(), this.repo.values()));
}

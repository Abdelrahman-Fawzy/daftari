import { Component, computed, inject } from '@angular/core';
import { addDays, toDayKey, todayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { FastingService } from '../data/fasting.service';
import { WeightViewState } from '../data/weight-view-state.service';
import { WeightRepository } from '../data/weight.repository';
import { DRINKS, dayKcal, drinkId, mealItem, planDay, planDayIndex } from '../domain/meal-plan';
import { PLANS } from '../domain/meal-plans.data';
import { FastSegmentComponent } from './fast-segment.component';

/**
 * "خطة الأكل": the 14-day high-protein plan scaled to the user's calories,
 * with meal swaps and the fasting version (old vWeight meal part, wIt, 'pw', 'pi', 'wsw', 'wswc').
 */
@Component({
  selector: 'section[appMealPlanCard]',
  imports: [FastSegmentComponent],
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    <h2>خطة الأكل <small>{{ ar(repo.config().kcal) }} سعرة في اليوم</small></h2>
    <div class="chips tabs">
      @for (x of plans; track $index) {
        <button class="chip" [class.sel]="$index === state.planWeek()" (click)="state.planWeek.set($index)">أسبوع {{ ar($index + 1) }}</button>
      }
    </div>
    <div class="chips tabs">
      @for (d of plans[state.planWeek()]; track $index) {
        <button class="chip" [class.sel]="$index === state.planDay()" (click)="state.planDay.set($index)">{{ d.d }}{{ d.f ? ' (صيام)' : '' }}</button>
      }
    </div>
    <div appFastSegment [dayKey]="plan().dayKey" [on]="plan().day.f" [label]="plan().dayKey === today() ? 'هتصوم النهارده؟' : 'هتصوم يوم ' + plan().day.d + ' ده؟'"></div>
    @if (plan().day.f) {
      <p class="fast">يوم صيام: نفس سعرات اليوم متقسمة على وجبتين، الفطار والسحور</p>
    }
    <div class="meals">
      @for (m of plan().meals; track $index) {
        <div class="meal"><div class="mh"><b>{{ m.t }}</b><span>{{ ar(m.kcal) }} سعرة · {{ ar(m.protein) }} جم بروتين</span></div>
          @for (it of m.items; track it.id) {
            <div class="it"><span>{{ it.name }}@if (it.swappedFrom) {<small class="wswd">بدل {{ it.swappedFrom }}</small>}</span><span class="wsr">{{ ar(it.kcal) }}<button class="wsw" [class.on]="!!it.swappedFrom" [attr.aria-expanded]="state.swapOpen() === it.id" [attr.aria-label]="'بدّل ' + it.original" title="بدّل الصنف" (click)="toggleSwap(it.id)">⇄</button></span></div>
            @if (state.swapOpen() === it.id) {
              <div class="wswp">
                @for (ch of it.choices; track ch.name) {
                  <button class="chip" [class.sel]="ch.selected" (click)="choose(it.id, ch.name)">{{ ch.name }} <small>{{ ch.grams }}</small></button>
                }
                @if (it.restore) {
                  <button class="chip" (click)="choose(it.id, '')">رجّع: {{ it.restore }}</button>
                }
                <small class="note">نفس السعرات تقريبًا، والجرامات متظبطة عليها.</small>
              </div>
            }
          }
          <div class="it dr"><span>مشروب (من غير سكر): {{ m.pre }}{{ m.drink }}@if (m.drink !== m.dr) {<small class="wswd">بدل {{ m.dr }}</small>}</span><span class="wsr"><button class="wsw" [class.on]="m.drink !== m.dr" [attr.aria-expanded]="state.swapOpen() === m.drinkId" [attr.aria-label]="'بدّل مشروب ' + m.t" title="بدّل المشروب" (click)="toggleSwap(m.drinkId)">⇄</button></span></div>
          @if (state.swapOpen() === m.drinkId) {
            <div class="wswp">
              @for (x of drinks; track x) {
                <button class="chip" [class.sel]="x === m.drink" (click)="choose(m.drinkId, x === m.dr ? '' : x)">{{ x }}</button>
              }
            </div>
          }
        </div>
      }
    </div>
    <div class="tot"><span>إجمالي اليوم</span><span>{{ ar(plan().kcal) }} سعرة · {{ ar(plan().protein) }} جم بروتين</span></div>
    <p class="note">السعرات تقديرية للأكل بعد الطبخ بأقل زيت ممكن (إير فراير أو شوي). الأوزان بالجرام بعد الطبخ. الخطة أسبوعين بيتبدلوا، كل يوم فيهم أكل مختلف وبروتين عالي (حوالي ثلث السعرات)، والجرامات بتتظبط لوحدها على عدد السعرات اللي كتبته.</p>
  `,
})
export class MealPlanCardComponent {
  protected readonly repo = inject(WeightRepository);
  protected readonly state = inject(WeightViewState);
  private readonly fasting = inject(FastingService);
  protected readonly ar = arNum;
  protected readonly plans = PLANS;
  protected readonly drinks = DRINKS;
  protected readonly today = todayKey;

  /** The chosen plan day, scaled to the user's calories. */
  protected readonly plan = computed(() => {
    const pw = this.state.planWeek(), pi = this.state.planDay();
    // The date of the chosen weekday in this week, so "هتصوم؟" is saved on the right day.
    const dayKey = toDayKey(addDays(new Date(), pi - planDayIndex(new Date())));
    const { day, pk } = planDay(pw, pi, this.fasting.isFasting(dayKey, !!PLANS[pw][pi].f));
    const r = this.repo.config().kcal / dayKcal(day), swaps = this.repo.swaps();
    let kcal = 0, protein = 0;
    const meals = day.m.map((m, mi) => {
      let s = 0, pp = 0;
      const items = m.i.map((x, ii) => {
        const it = mealItem(pk, mi, ii, x, r, swaps);
        s += it.kcal;
        pp += it.protein;
        return it;
      });
      kcal += s;
      protein += pp;
      const did = drinkId(pk, mi);
      return { t: m.t, dr: m.dr, pre: m.pre ?? '', drink: swaps[did] || m.dr, drinkId: did, items, kcal: s, protein: Math.round(pp) };
    });
    return { dayKey, day, meals, kcal, protein: Math.round(protein) };
  });

  /** Old 'wsw' */
  protected toggleSwap(id: string): void {
    this.state.swapOpen.set(this.state.swapOpen() === id ? null : id);
  }

  /** Old 'wswc' */
  protected choose(id: string, name: string): void {
    this.state.swapOpen.set(null);
    this.repo.setSwap(id, name);
  }
}

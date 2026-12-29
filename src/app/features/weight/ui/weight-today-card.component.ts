import { Component, computed, inject, input } from '@angular/core';
import { PageTabsService } from '../../../layout/page-tabs/page-tabs.service';
import { RouterLink } from '@angular/router';
import { fromDayKey, todayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { FastingService } from '../data/fasting.service';
import { WeightViewState } from '../data/weight-view-state.service';
import { WeightRepository } from '../data/weight.repository';
import { planDay, planDayIndex, scaledDayKcal } from '../domain/meal-plan';
import { PLANS } from '../domain/meal-plans.data';
import { CUP_ML, FOOD_LEVELS, ar1, cupsPerDay, planPosition, planWeeks, walkBurn } from '../domain/weight-plan';
import { FastSegmentComponent } from './fast-segment.component';

/**
 * The day card "الوزن والصحة" (old vWeightToday + wTodayExtra):
 * food, water cups, walking, sleep and fasting for one day.
 *   <section appWeightTodayCard [dayKey]="k"></section>
 */
@Component({
  selector: 'section[appWeightTodayCard]',
  imports: [RouterLink, FastSegmentComponent],
  host: { class: 'card' },
  template: `
      <h2>الوزن والصحة <small>{{ position() }}</small></h2>
      <div class="wtr"><b>الأكل النهارده</b><div class="chips">
        @for (f of foodLevels; track f[0]) {
          <button class="chip" [class.sel]="x()['wa'] === f[0]" [attr.aria-pressed]="x()['wa'] === f[0]" (click)="repo.setFood(dayKey(), f[0])">{{ f[1] }}</button>
        }
      </div></div>
      <div class="wtr"><b>المية <small>{{ ar(cups()) }} من {{ ar(cupsGoal()) }} كوباية · {{ ar1((cups() * cupMl) / 1000) }} من {{ ar1(c().water) }} لتر</small></b><div class="cups">
        @for (i of cupList(); track i) {
          <button class="cup" [class.on]="i < cups()" [attr.aria-label]="ar(i + 1) + ' كوباية'" (click)="repo.tapCup(dayKey(), i + 1)"></button>
        }
      </div></div>
      <div class="wtr"><b>المشي <small>{{ burn() ? '≈ ' + ar(burn()) + ' سعرة' : 'الهدف ' + ar(c().walk) + ' دقيقة' }}</small></b><div class="wwk">
        <label class="exw"><input type="number" inputmode="numeric" min="0" max="600" [value]="x()['wmin'] || ''" placeholder="صفر" aria-label="دقايق المشي"
          (change)="repo.setWalk(dayKey(), 'wmin', $any($event.target).value)"><small>دقيقة</small></label>
        <label class="exw"><input type="number" inputmode="numeric" min="0" max="100000" step="100" [value]="x()['wstp'] || ''" placeholder="صفر" aria-label="عدد الخطوات" style="width:92px"
          (change)="repo.setWalk(dayKey(), 'wstp', $any($event.target).value)"><small>خطوة (اختياري)</small></label>
      </div></div>
      <div class="wtr"><b>النوم</b><div class="qdc" style="max-width:260px"><span>نمت كام ساعة؟</span>
        <button class="btn ghost" aria-label="قلّل نص ساعة" (click)="repo.stepSleep(dayKey(), -0.5)">−</button>
        <b>{{ x()['sl'] ? ar1(x()['sl']) : '—' }}</b>
        <button class="btn ghost" aria-label="زوّد نص ساعة" (click)="repo.stepSleep(dayKey(), 0.5)">+</button>
      </div></div>
      <p class="note">أكل اليوم ده في الخطة: {{ ar(plan().kcal) }} سعرة{{ plan().fast ? ' على وجبتين، الفطار والسحور' : '' }}. <a routerLink="/weight" (click)="tabs.select('food')">شوف الخطة والأوزان</a></p>
      <div appFastSegment [dayKey]="dayKey()" [on]="plan().fast" [label]="dayKey() === today() ? 'هتصوم النهارده؟' : 'صمت اليوم ده؟'"></div>
  `,
})
export class WeightTodayCardComponent {
  protected readonly tabs = inject(PageTabsService);
  readonly dayKey = input.required<string>();

  protected readonly repo = inject(WeightRepository);
  private readonly fasting = inject(FastingService);
  private readonly state = inject(WeightViewState);

  protected readonly ar = arNum;
  protected readonly ar1 = ar1;
  protected readonly foodLevels = FOOD_LEVELS;
  protected readonly cupMl = CUP_ML;
  protected readonly today = todayKey;

  protected readonly c = this.repo.config;
  /** The day can be recorded before the plan starts and after it ends too. */
  protected readonly position = computed(() => {
    const c = this.c(), n = planPosition(c, this.dayKey());
    if (n) return `أسبوع ${arNum(n.w)} من ${arNum(planWeeks(c))}`;
    return this.dayKey() < c.startDate ? 'قبل بداية الخطة' : 'بعد نهاية الخطة';
  });
  protected readonly x = computed(() => this.repo.day(this.dayKey()));
  protected readonly cups = computed<number>(() => this.x()['cups'] || 0);
  protected readonly cupsGoal = computed(() => cupsPerDay(this.c()));
  protected readonly cupList = computed(() => Array.from({ length: this.cupsGoal() }, (_, i) => i));
  protected readonly burn = computed(() => walkBurn(this.x(), this.repo.currentKg()));

  /** The plan day of this date (in the plan week chosen on the weight page, like the old app). */
  protected readonly plan = computed(() => {
    const w = this.state.planWeek(), di = planDayIndex(fromDayKey(this.dayKey()));
    const day = planDay(w, di, this.fasting.isFasting(this.dayKey(), PLANS[w][di].f)).day;
    return { fast: day.f, kcal: scaledDayKcal(day, this.c().kcal) };
  });
}

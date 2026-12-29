import { Component, computed, inject } from '@angular/core';
import { PageTabsService } from '../../layout/page-tabs/page-tabs.service';
import { hideTabsUntil } from '../../layout/page-tabs/hide-tabs-until';
import { CalendarService } from '../../core/state/calendar.service';
import { todayKey } from '../../core/utils/date.utils';
import { WeightViewState } from './data/weight-view-state.service';
import { WeightRepository } from './data/weight.repository';
import { ar1, planPosition, planWeeks, progressSummary, weekSummary } from './domain/weight-plan';
import { DailyTrackingCardComponent } from './ui/daily-tracking-card.component';
import { GymCardComponent } from './ui/gym-card.component';
import { MealPlanCardComponent } from './ui/meal-plan-card.component';
import { WeightChartCardComponent } from './ui/weight-chart-card.component';
import { WeightProfileCardComponent } from './ui/weight-profile-card.component';
import { WeightProgressCardComponent } from './ui/weight-progress-card.component';
import { WeightSetupComponent } from './ui/weight-setup.component';
import { WeightTodayCardComponent } from './ui/weight-today-card.component';
import { WeightNotesCardComponent, WeightThisWeekCardComponent, WeightWeekTableCardComponent } from './ui/weight-week-cards.component';
import { WeightsLogCardComponent } from './ui/weights-log-card.component';

/**
 * الوزن والصحة (old VT(vWeight, k => wSet() ? vWeightToday(k) : '')).
 * No plan yet → the setup form. Otherwise: the day card, then the plan page.
 */
@Component({
  selector: 'app-weight-page',
  imports: [
    WeightSetupComponent, WeightTodayCardComponent, WeightProfileCardComponent, WeightProgressCardComponent, WeightChartCardComponent,
    WeightThisWeekCardComponent, WeightNotesCardComponent, WeightWeekTableCardComponent, WeightsLogCardComponent,
    DailyTrackingCardComponent, GymCardComponent, MealPlanCardComponent,
  ],
  host: { style: 'display:contents' },
  template: `
    @if (!repo.isSet()) {
      <app-weight-setup />
    } @else {
      @switch (tabs.current()) {
        @case ('progress') {
          <div class="mhead keep"><h2>متابعة الوزن: {{ ar1(repo.config().start) }} ← {{ ar1(repo.config().goal) }} كجم</h2></div>
          <div class="hgrid">
            <section appWeightProgressCard></section>
            <section appWeightChartCard></section>
          </div>
          <div class="grid" style="margin-top:14px">
            <section appWeightsLogCard></section>
            <section appWeightThisWeekCard [weeks]="weeks()"></section>
            <section appWeightNotesCard [weeks]="weeks()"></section>
            @if (weeks().length) {
              <section appWeightWeekTableCard [weeks]="weeks()" [nowWeek]="now()?.w ?? null"></section>
            }
            <section appDailyTrackingCard></section>
          </div>
        }
        @case ('food') {
          <div class="grid">
            <section appMealPlanCard></section>
            @if (repo.config().gym) {
              <section appGymCard></section>
            }
          </div>
        }
        @case ('plan') {
          <div class="grid wtop"><section appWeightProfileCard [kg]="progress().cur" [perWeek]="progress().tp"></section></div>
          @if (state.askReset()) {
            <div class="reset card"><h2>تمسح الأوزان والأيام المسجلة؟</h2><p>بياناتك (الوزن والهدف والإعدادات) هتفضل زي ما هي. هتقدر تتراجع خلال ٥ ثواني.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn danger" (click)="reset()">أيوه، امسح</button><button class="btn ghost" (click)="state.askReset.set(false)">لأ، رجوع</button></div></div>
          } @else {
            <div style="margin-top:18px"><div class="add"><button class="btn ghost" (click)="state.askReset.set(true)">امسح الأوزان والأيام المسجلة</button><button class="btn danger" (click)="repo.deletePlan()">امسح الخطة كلها</button></div></div>
          }
        }
        @default {
          @if (ended()) {
            <div class="card wend"><p><b>مدة خطتك خلصت.</b> كمّل عليها ٤ أسابيع، أو امسحها من «الخطة» وابدأ واحدة جديدة.</p><button class="btn" (click)="repo.extendPlan()">كمّل ٤ أسابيع</button></div>
          }
          <div class="grid gtop"><section appWeightTodayCard [dayKey]="cal.dayKey()"></section></div>
        }
      }
    }
  `,
})
export class WeightPage {
  protected readonly tabs = inject(PageTabsService);

  constructor() {
    hideTabsUntil(() => this.repo.isSet());
  }

  protected readonly repo = inject(WeightRepository);
  protected readonly state = inject(WeightViewState);
  protected readonly cal = inject(CalendarService);
  protected readonly ar1 = ar1;

  protected readonly now = computed(() => planPosition(this.repo.config()));
  protected readonly ended = computed(() => !this.now() && todayKey() >= this.repo.config().startDate);
  protected readonly progress = computed(() => progressSummary(this.repo.config(), this.repo.values()));

  /** Plan weeks up to this week (old vWeightExtra `wk`). */
  protected readonly weeks = computed(() => {
    const c = this.repo.config(), now = this.now();
    const cw = now ? now.w : todayKey() < c.startDate ? 0 : planWeeks(c);
    const kg = this.repo.currentKg(), days = this.repo.days(), v = this.repo.values();
    return Array.from({ length: Math.max(cw, 0) }, (_, i) => weekSummary(c, i + 1, kg, days, v, (k) => this.repo.day(k)));
  });

  /** Old 'wresetYes' */
  protected reset(): void {
    this.state.askReset.set(false);
    this.repo.resetLog();
  }
}

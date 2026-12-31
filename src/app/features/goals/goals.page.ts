import { Component, computed, inject } from '@angular/core';
import { GoalsViewState } from './data/goals-view.state';
import { GOAL_PERIODS, GoalPeriod, PERIOD_UNIT, periodKey, periodLabel, shiftPeriod } from './domain/goal.model';
import { GoalsOverviewComponent } from './ui/goals-overview.component';
import { GoalsPeriodCardComponent } from './ui/goals-period-card.component';

/** الأهداف: week / month / year goals. Old: vGoals + gEvent */
@Component({
  selector: 'app-goals-page',
  host: { style: 'display:contents' },
  imports: [GoalsOverviewComponent, GoalsPeriodCardComponent],
  template: `
    <div appGoalsOverview></div>
    <div class="mhead" style="margin-top:18px"><h2>{{ title() }}</h2><button aria-label="اللي قبله" (click)="shift(-1)">‹</button><button aria-label="اللي بعده" (click)="shift(1)">›</button>@if (!isCurrent()) {<button style="font-size:14px;padding:0 12px;width:auto" (click)="view.anchor.set(now())">الحالي</button>}</div>
    <div class="seg" role="tablist">
      @for (p of periods; track p) {
        <button role="tab" [attr.aria-selected]="view.period() === p" [class.on]="view.period() === p" (click)="view.period.set(p)">{{ units[p] }}</button>
      }
    </div>
    <div class="grid">
      <section appGoalsPeriodCard></section>
    </div>
  `,
})
export class GoalsPage {
  protected readonly view = inject(GoalsViewState);
  protected readonly periods = GOAL_PERIODS;
  protected readonly units = PERIOD_UNIT;
  protected readonly now = () => new Date();

  protected readonly isCurrent = computed(
    () => periodKey(this.view.period(), this.view.anchor()) === periodKey(this.view.period(), new Date()),
  );

  protected readonly title = computed(() => {
    const p: GoalPeriod = this.view.period();
    return 'أهداف ' + (p === 'year' ? 'سنة ' : p === 'week' ? 'الأسبوع ' : '') + periodLabel(p, this.view.anchor());
  });

  /** Old: gprev / gnext */
  protected shift(n: number): void {
    this.view.anchor.update((a) => shiftPeriod(this.view.period(), a, n));
  }
}

import { Component, computed, inject } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { GoalsRepository } from '../data/goals.repository';
import { GoalsViewState } from '../data/goals-view.state';
import { GOAL_PERIODS, GoalPeriod, goalProgress, goalsAverage, periodKey } from '../domain/goal.model';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** The 3 boxes on top: this week / month / year, "n من m" with a bar. Old: `ov` in vGoals */
@Component({
  selector: 'div[appGoalsOverview]',
  host: { class: 'gov3' },
  imports: [ZeroBadgeDirective],
  template: `
    @for (b of boxes(); track b.p) {
      <button class="gov" [class.on]="b.on" (click)="open(b.p)"><small>{{ b.name }}</small>@if (b.total) {<span class="big">{{ ar(b.done) }}</span><small class="of"> من {{ ar(b.total) }}</small>} @else {<span class="big none">مفيش</span>}<div class="bar"><span [style.width.%]="b.avg"></span></div></button>
    }
  `,
})
export class GoalsOverviewComponent {
  private readonly repo = inject(GoalsRepository);
  private readonly view = inject(GoalsViewState);
  protected readonly ar = arNum;

  private static readonly NAMES: Record<GoalPeriod, string> = { week: 'الأسبوع ده', month: 'الشهر ده', year: 'السنة دي' };

  protected readonly boxes = computed(() => {
    const now = new Date();
    const showingNow = periodKey(this.view.period(), this.view.anchor()) === periodKey(this.view.period(), now);
    return GOAL_PERIODS.map((p) => {
      const gs = this.repo.goalsIn(p, periodKey(p, now));
      return {
        p,
        name: GoalsOverviewComponent.NAMES[p],
        done: gs.filter((g) => goalProgress(g) >= 100).length,
        total: gs.length,
        avg: goalsAverage(gs),
        on: this.view.period() === p && showingNow,
      };
    });
  });

  /** Old: data-a="gper" */
  protected open(p: GoalPeriod): void {
    this.view.period.set(p);
    this.view.anchor.set(new Date());
  }
}

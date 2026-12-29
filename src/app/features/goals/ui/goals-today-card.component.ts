import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { arNum } from '../../../core/utils/number.utils';
import { GoalsRepository } from '../data/goals.repository';
import { goalProgress } from '../domain/goal.model';
import { GoalRowComponent } from './goal-row.component';

/**
 * "أهداف الأسبوع" card for the home page: <section appGoalsTodayCard></section>
 * (the old home showed it only when gWeekN() > 0). Old: vGoalsToday
 */
@Component({
  selector: 'section[appGoalsTodayCard]',
  host: { class: 'card' },
  imports: [RouterLink, GoalRowComponent],
  template: `
    @if (!goals().length) {
      <h2>أهداف الأسبوع</h2><div class="empty">حط أهداف الأسبوع من <a routerLink="/goals">تبويب الأهداف</a>.</div>
    } @else {
      <h2>أهداف الأسبوع <small>{{ ar(doneCount()) }} من {{ ar(goals().length) }}</small></h2>
      @for (g of goals(); track g.k) {
        <div appGoalRow [goal]="g" [compact]="true"></div>
      }
    }
  `,
})
export class GoalsTodayCardComponent {
  private readonly repo = inject(GoalsRepository);
  protected readonly ar = arNum;
  protected readonly goals = this.repo.thisWeek;
  protected readonly doneCount = computed(() => this.goals().filter((g) => goalProgress(g) >= 100).length);
}

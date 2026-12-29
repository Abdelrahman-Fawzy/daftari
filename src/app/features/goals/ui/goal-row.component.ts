import { Component, computed, inject, input, output } from '@angular/core';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { arNum } from '../../../core/utils/number.utils';
import { GoalsRepository } from '../data/goals.repository';
import { TasksRepository } from '../../tasks/data/tasks.repository';
import { Goal, goalProgress } from '../domain/goal.model';

/**
 * One goal: ✓ for single goals, − n/N + for counted ones, a slider for old goals without a count.
 * `compact` hides the delete button (home card). Old: gRow(g, compact)
 */
@Component({
  selector: 'div[appGoalRow]',
  imports: [RowActionsComponent],
  host: { class: 'row g', '[class.done]': 'done()' },
  template: `
    @let g = goal();
    @if (g.n === 1) {
      <button class="chk" [class.on]="done()" [attr.aria-pressed]="done()" [attr.aria-label]="g.title" (click)="repo.toggle(g.k)">✓</button>
    }
    <span class="t"><b data-u>{{ g.title }}</b><small>{{ g.area }}{{ (g.n || 0) > 1 || !g.n ? ' · ' + ar(progress()) + '٪' : '' }}{{ tasksText() }}{{ g.moved ? ' · اتنقل للفترة اللي بعدها' : '' }}</small>
      @if ((g.n || 0) > 1) {
        <div class="bar"><span [style.width.%]="progress()"></span></div>
      }
      @if (!g.n) {
        <input type="range" min="0" max="100" step="5" [value]="g.pct || 0" [attr.aria-label]="'تقدّم ' + g.title"
               (change)="repo.setPercent(g.k, +$any($event.target).value)">
      }
    </span>
    @if ((g.n || 0) > 1) {
      <div class="gcnt">
        <button class="btn ghost" aria-label="قلّل" (click)="repo.count(g.k, -1)">−</button>
        <b>{{ ar(g.cur || 0) }}<small>/{{ ar(g.n || 0) }}</small></b>
        <button class="btn ghost" aria-label="زوّد" (click)="repo.count(g.k, 1)">+</button>
      </div>
    }
    @if (!compact()) {
      <app-row-actions [name]="g.title" (edit)="edit.emit()" (remove)="repo.remove(g.k)" />
    }
  `,
})
export class GoalRowComponent {
  readonly goal = input.required<Goal>();
  readonly compact = input(false);
  /** The ✎ button (the page opens the edit form). */
  readonly edit = output<void>();

  protected readonly repo = inject(GoalsRepository);
  private readonly tasks = inject(TasksRepository);
  protected readonly ar = arNum;
  protected readonly progress = computed(() => goalProgress(this.goal()));
  /** " · خلصت ٢ من ٥ مهام" (the list itself is under the row on the goals page). */
  protected readonly tasksText = computed(() => {
    const list = this.compact() ? this.tasks.tasksByGoal()[this.goal().k] || [] : [];
    return list.length ? ` · مهامه: خلصت ${arNum(list.filter((t) => t.done).length)} من ${arNum(list.length)}` : '';
  });
  protected readonly done = computed(() => this.progress() >= 100);
}

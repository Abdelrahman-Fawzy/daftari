import { Component, computed, inject, input, signal } from '@angular/core';
import { formatDay, fromDayKey, todayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
// Straight from the file, not tasks.api: tasks use goals too, and the two api files would import each other.
import { TasksRepository } from '../../tasks/data/tasks.repository';
import { Task } from '../../tasks/domain/task.model';

const SHOWN = 5;

/** The tasks linked to a goal, under it: what is done and what is left. They can be ticked here too. */
@Component({
  selector: 'div[appGoalTasks]',
  host: { class: 'gtk' },
  template: `
    <small class="gth">خلصت {{ ar(doneCount()) }} من {{ ar(tasks().length) }} {{ tasks().length > 2 && tasks().length <= 10 ? 'مهام' : 'مهمة' }}</small>
    @for (t of shown(); track t.k) {
      <div class="row sub" [class.done]="!!t.done"><button class="chk" [class.on]="!!t.done" [attr.aria-pressed]="!!t.done" [attr.aria-label]="'خلصت ' + t.title" (click)="repo.toggle(t.k)">✓</button><span class="t"><span data-u>{{ t.title }}</span>@if (when(t); as w) {<small>{{ w }}</small>}</span></div>
    }
    @if (tasks().length > limit) {
      <button type="button" class="gtm" (click)="all.set(!all())">{{ all() ? 'أقل' : 'كل المهام (' + ar(tasks().length) + ')' }}</button>
    }
  `,
})
export class GoalTasksComponent {
  /** Key of the goal. */
  readonly appGoalTasks = input.required<string>();

  protected readonly repo = inject(TasksRepository);
  protected readonly ar = arNum;
  protected readonly limit = SHOWN;
  protected readonly all = signal(false);

  protected readonly tasks = computed(() => this.repo.tasksByGoal()[this.appGoalTasks()] || []);
  protected readonly doneCount = computed(() => this.tasks().filter((t) => t.done).length);
  protected readonly shown = computed(() => (this.all() ? this.tasks() : this.tasks().slice(0, SHOWN)));

  protected when(t: Task): string {
    if (t.done) return t.doneAt ? 'خلصت ' + formatDay(fromDayKey(t.doneAt)) : '';
    if (!t.date) return '';
    return t.date < todayKey() ? 'فات ميعادها' : t.date === todayKey() ? 'النهارده' : formatDay(fromDayKey(t.date));
  }
}

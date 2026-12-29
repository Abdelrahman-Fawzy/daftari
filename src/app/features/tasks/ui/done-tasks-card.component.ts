import { Component, computed, inject } from '@angular/core';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { formatDay, fromDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { TasksRepository } from '../data/tasks.repository';
import { Task } from '../domain/task.model';
import { TaskSheetComponent } from './task-sheet.component';

/**
 * "خلصت": finished tasks, newest first, grouped by the day they were done (last 60).
 * The page shows it only when there are done tasks. Old: last card of vTasks
 */
@Component({
  selector: 'section[appDoneTasksCard]',
  host: { class: 'card' },
  imports: [RowActionsComponent, TaskSheetComponent],
  template: `
    <h2>خلصت <small>{{ ar(done().length) }}</small><button type="button" class="btn ghost tclr" (click)="repo.clearDone()">مسح المكتمل</button></h2>
    <app-task-sheet #sheet />
    @for (d of byDay(); track d.day) {
      <h3 class="msh">{{ d.label }} <small>{{ ar(d.tasks.length) }}</small></h3>
      @for (t of d.tasks; track t.k) {
        <div class="row done"><button class="chk on" aria-label="رجّعها" aria-pressed="true" (click)="repo.toggle(t.k)">✓</button><span class="t"><span data-u>{{ t.title }}</span>@if (t.cat) {<small>{{ t.cat }}</small>}</span><app-row-actions [name]="t.title" (edit)="sheet.edit(t)" (remove)="repo.remove(t.k)" /></div>
      }
    }
  `,
})
export class DoneTasksCardComponent {
  protected readonly repo = inject(TasksRepository);
  protected readonly ar = arNum;

  private static readonly doneDay = (t: Task) => t.doneAt || t.date || '';

  protected readonly done = computed(() =>
    this.repo
      .all()
      .filter((t) => t.done)
      .sort(
        (a, b) =>
          DoneTasksCardComponent.doneDay(b).localeCompare(DoneTasksCardComponent.doneDay(a)) || (b.t || 0) - (a.t || 0),
      ),
  );

  /** Old: byD (keeps the order days first appear in, like the old object did for day keys) */
  protected readonly byDay = computed(() => {
    const groups = new Map<string, Task[]>();
    this.done()
      .slice(0, 60)
      .forEach((t) => {
        const d = DoneTasksCardComponent.doneDay(t);
        groups.set(d, [...(groups.get(d) || []), t]);
      });
    return [...groups].map(([day, tasks]) => ({ day, tasks, label: day ? formatDay(fromDayKey(day)) : 'قديم' }));
  });
}

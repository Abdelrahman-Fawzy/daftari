import { Component, computed, inject } from '@angular/core';
import { PageTabsService } from '../../layout/page-tabs/page-tabs.service';
import { TasksRepository } from './data/tasks.repository';
import { DoneTasksCardComponent } from './ui/done-tasks-card.component';
import { TasksKpisComponent } from './ui/tasks-kpis.component';
import { TasksListCardComponent } from './ui/tasks-list-card.component';

/** المهام: numbers, open tasks by due date, new task popup, done tasks. Old: vTasks + tEvent + tSubmit */
@Component({
  selector: 'app-tasks-page',
  host: { style: 'display:contents' },
  imports: [TasksKpisComponent, TasksListCardComponent, DoneTasksCardComponent],
  template: `
    <div class="grid">
      @if (tabs.is('open')) {
        <section appTasksListCard></section>
      } @else {
        <section appTasksKpis></section>
        @if (hasDone()) {
          <section appDoneTasksCard></section>
        } @else {
          <div class="card empty">لسه مفيش مهام خلصت.</div>
        }
      }
    </div>
  `,
})
export class TasksPage {
  protected readonly tabs = inject(PageTabsService);
  private readonly repo = inject(TasksRepository);
  protected readonly hasDone = computed(() => this.repo.all().some((t) => t.done));
}

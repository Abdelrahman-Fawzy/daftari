import { Component, inject } from '@angular/core';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { sheetState } from '../../../shared/components/sheet/sheet-state';
import { todayKey } from '../../../core/utils/date.utils';
import { TasksRepository } from '../data/tasks.repository';
import { Task, readTaskFields } from '../domain/task.model';
import { TaskFieldsComponent } from './task-fields.component';

/**
 * The task popup, to add or edit:
 *   <button appAdd="مهمة جديدة" (click)="sheet.add()"></button>
 *   <app-task-sheet #sheet />
 */
@Component({
  selector: 'app-task-sheet',
  imports: [SheetComponent, TaskFieldsComponent],
  host: { style: 'display:contents' },
  template: `
    <app-sheet [title]="form.item() ? 'عدّل المهمة' : 'مهمة جديدة'" [open]="form.isOpen()" (openChange)="form.change($event)">
      @if (form.isOpen()) {
        <form class="bform" (submit)="save($event)"><app-task-fields [task]="form.item() ?? { date: today() }" /><button class="btn">{{ form.item() ? 'احفظ' : 'ضيف' }}</button></form>
      }
    </app-sheet>
  `,
})
export class TaskSheetComponent {
  private readonly repo = inject(TasksRepository);
  protected readonly form = sheetState<Task>();
  protected readonly today = todayKey;

  add(): void {
    this.form.add();
  }

  edit(t: Task): void {
    this.form.edit(t);
  }

  /** Old: submit data-f="task2" */
  protected save(e: Event): void {
    e.preventDefault();
    const fields = readTaskFields(new FormData(e.target as HTMLFormElement)), t = this.form.item();
    if (!fields.title) return;
    if (t) this.repo.edit(t.k, fields);
    else this.repo.add(fields);
    this.form.close();
  }
}

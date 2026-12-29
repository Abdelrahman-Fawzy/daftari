import { Component, computed, inject } from '@angular/core';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { arNum } from '../../../core/utils/number.utils';
import { TasksRepository } from '../data/tasks.repository';
import { TasksViewState } from '../data/tasks-view.state';
import { CATEGORIES, groupTasks } from '../domain/task.model';
import { TaskRowComponent } from './task-row.component';
import { TaskSheetComponent } from './task-sheet.component';

/** All open tasks grouped by when they are due, with a category filter. Old: main card of vTasks */
@Component({
  selector: 'section[appTasksListCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  imports: [AddButtonComponent, TaskRowComponent, TaskSheetComponent],
  template: `
    <h2>المهام <small>{{ ar(filtered().length) }}</small><button appAdd="مهمة جديدة" (click)="sheet.add()"></button></h2><app-task-sheet #sheet />
    <div class="chips" style="margin-bottom:6px"><button class="chip" [class.on]="!view.category()" (click)="view.category.set('')">الكل</button>@for (c of usedCategories(); track c) {<button class="chip" [class.on]="view.category() === c" (click)="view.category.set(c)">{{ c }} ({{ ar(byCategory()[c]) }})</button>}</div>
    @for (g of groups(); track g.id) {
      <h3 class="msh" [class.late]="g.id === 'late'">{{ g.name }} <small>{{ ar(g.tasks.length) }}</small></h3>
      @for (t of g.tasks; track t.k) {
        <div appTaskRow [task]="t" [showDate]="g.id !== 'today' && g.id !== 'tom'"></div>
      }
    } @empty {
      <div class="empty">مفيش حاجة فاضلة. دوس + وضيف مهمة.</div>
    }
    <p class="note">دوس على المهمة تفتح خطواتها، ومن ⋮ تعدّلها أو تأجّلها أو تخليها من أهم ٣. والمهمة المتكررة لما تخلّصها بتتعمل التانية لوحدها في ميعادها الجاي.</p>
  `,
})
export class TasksListCardComponent {
  private readonly repo = inject(TasksRepository);
  protected readonly view = inject(TasksViewState);
  protected readonly ar = arNum;

  private readonly open = computed(() => this.repo.all().filter((t) => !t.done));
  /** Open tasks per category. Old: bc */
  protected readonly byCategory = computed(() => {
    const bc: Record<string, number> = {};
    this.open().forEach((t) => { if (t.cat) bc[t.cat] = (bc[t.cat] || 0) + 1; });
    return bc;
  });
  protected readonly usedCategories = computed(() => CATEGORIES.filter((c) => this.byCategory()[c]));
  /** Old: fo */
  protected readonly filtered = computed(() => {
    const c = this.view.category();
    return this.open().filter((t) => !c || t.cat === c);
  });
  protected readonly groups = computed(() => groupTasks(this.filtered()));
}

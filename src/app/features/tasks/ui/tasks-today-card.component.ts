import { Component, computed, inject } from '@angular/core';
import { CalendarService } from '../../../core/state/calendar.service';
import { todayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { TasksRepository } from '../data/tasks.repository';
import { sortTasksOfDay } from '../domain/task.model';
import { TaskRowComponent } from './task-row.component';

/**
 * "المهام" card of the shown day (home page): today's top 3, the rest, and a quick add form.
 * Today also shows late tasks; every day shows open tasks without a date.
 * Use: <section appTasksTodayCard></section>. Old: vTasksToday(key(day))
 */
@Component({
  selector: 'section[appTasksTodayCard]',
  host: { class: 'card' },
  imports: [TaskRowComponent],
  template: `
    <h2>المهام <small>{{ ar(openCount()) }} فاضلين</small></h2>
    @if (isToday()) {
      @if (top().length) {
        <h3 class="msh">أهم ٣ النهارده <small>{{ ar(top().length) }}/٣</small></h3>
        @for (t of top(); track t.k) {
          <div appTaskRow [task]="t"></div>
        }
        <h3 class="msh">الباقي</h3>
      } @else if (openCount()) {
        <p class="note" style="margin:-6px 0 4px">دوس ★ على أهم ٣ مهام تركّز فيهم النهارده.</p>
      }
    }
    @for (t of rest(); track t.k) {
      <div appTaskRow [task]="t"></div>
    } @empty {
      @if (!top().length) {
        <div class="empty">مفيش مهام لليوم ده.</div>
      }
    }
    <form class="add" style="margin-top:8px" (submit)="add($event)"><input type="text" name="title" placeholder="مهمة جديدة لليوم ده" required style="flex:2 1 160px" aria-label="مهمة جديدة"><input type="time" name="time" aria-label="الساعة (اختياري)" style="flex:1 1 110px"><button class="btn">ضيف</button></form>
  `,
})
export class TasksTodayCardComponent {
  private readonly repo = inject(TasksRepository);
  private readonly cal = inject(CalendarService);
  protected readonly ar = arNum;

  protected readonly isToday = computed(() => this.cal.dayKey() === todayKey());

  private readonly tasks = computed(() => {
    const k = this.cal.dayKey(), isT = this.isToday();
    return this.repo
      .all()
      .filter((t) => t.date === k || (!t.date && !t.done) || (isT && !t.done && !!t.date && t.date < k))
      .sort(sortTasksOfDay);
  });

  private readonly isTop = (t: { top?: string; done?: boolean }) => t.top === this.cal.dayKey() && !t.done;
  protected readonly top = computed(() => this.tasks().filter((t) => this.isTop(t)));
  protected readonly rest = computed(() => this.tasks().filter((t) => !this.isTop(t)));
  protected readonly openCount = computed(() => this.tasks().filter((t) => !t.done).length);

  /** Old: submit data-f="task" (adds to the shown day) */
  protected add(e: Event): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const v = new FormData(form);
    const title = String(v.get('title') || '');
    if (!title.trim()) return;
    this.repo.addForDay(title, String(v.get('time') || ''), this.cal.dayKey());
    form.reset();
  }
}

import { Component, computed, inject, input } from '@angular/core';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { formatDay, formatTime, fromDayKey, todayKey } from '../../../core/utils/date.utils';
import { arNum, percent } from '../../../core/utils/number.utils';
import { GoalsRepository } from '../../goals/goals.api';
import { TasksRepository } from '../data/tasks.repository';
import { TasksViewState } from '../data/tasks-view.state';
import { PRIORITIES, REPEATS, Task, linksOf, readTaskFields } from '../domain/task.model';
import { TaskFieldsComponent } from './task-fields.component';

/** One piece of the grey line under a task title ("فات ميعادها · ٣ م · مهم ..."). */
interface MetaPart {
  text: string;
  /** CSS class of a <span> around it ("late", "tp p1"). */
  cls?: string;
  /** Text the user typed (goal title). */
  user?: boolean;
}

/**
 * A task: ✓, title with details, and a ⋮ menu (top 3, postpone, edit, delete). Clicking the title opens
 * its steps and the edit form. `showDate` adds the date to the details.
 * Old: tRow(t, {date})
 */
@Component({
  selector: 'div[appTaskRow]',
  host: { class: 'trow', '[class.done]': '!!task().done', '[class.tstar]': 'starred() && !task().done' },
  imports: [RowActionsComponent, TaskFieldsComponent],
  template: `
    @let t = task();
    <div class="row"><button class="chk" [class.on]="t.done" aria-label="خلصت" [attr.aria-pressed]="!!t.done" (click)="repo.toggle(t.k)">✓</button>
      <button class="t tt" [attr.aria-expanded]="open()" (click)="view.toggleOpen(t.k)"><span data-u>{{ t.title }}</span>@if (meta().length) {<small>@for (m of meta(); track $index) {<ng-container>{{ $index ? ' · ' : '' }}</ng-container>@if (m.cls) {<span [class]="m.cls">{{ m.text }}</span>} @else if (m.user) {<span data-u>{{ m.text }}</span>} @else {<ng-container>{{ m.text }}</ng-container>}}</small>}@if (subs().length) {<span class="bar"><span [style.width.%]="subsPercent()"></span></span>}</button>
      <app-row-actions [name]="t.title" (edit)="view.toggleOpen(t.k)" (remove)="repo.remove(t.k)">
        @if (!t.done) {
          <button type="button" (click)="repo.toggleTop(t.k)"><i aria-hidden="true">★</i>{{ starred() ? 'شيلها من أهم ٣' : 'من أهم ٣ النهارده' }}</button>
          <button type="button" (click)="repo.postpone(t.k)"><i aria-hidden="true">↷</i>أجّلها لبكره</button>
        }
      </app-row-actions>
    </div>
    @if (open()) {
      <div class="tdet">
        @for (s of subs(); track $index; let i = $index) {
          <div class="row sub" [class.done]="s.d"><button class="chk" [attr.aria-pressed]="!!s.d" aria-label="خلصت الخطوة" (click)="repo.toggleStep(t.k, i)">{{ s.d ? '✓' : '' }}</button><span class="t" data-u>{{ s.x }}</span><button class="x" aria-label="امسح الخطوة" (click)="repo.deleteStep(t.k, i)">×</button></div>
        }
        <form class="add" (submit)="addStep($event)"><input type="text" name="x" placeholder="خطوة جوه المهمة" required maxlength="80" aria-label="خطوة جديدة" style="flex:1 1 160px"><button class="btn ghost">ضيف خطوة</button></form>
        <form class="bform" style="margin-top:10px" (submit)="saveEdit($event)"><app-task-fields [task]="t" /><button class="btn">احفظ التعديل</button></form>
      </div>
    }
  `,
})
export class TaskRowComponent {
  readonly task = input.required<Task>();
  /** Show the date in the details (not needed under "النهارده" / "بكره"). */
  readonly showDate = input(false);

  protected readonly repo = inject(TasksRepository);
  protected readonly view = inject(TasksViewState);
  private readonly goals = inject(GoalsRepository);

  protected readonly open = computed(() => this.view.openId() === this.task().k);
  protected readonly starred = computed(() => this.task().top === todayKey());
  protected readonly subs = computed(() => this.task().subs || []);
  private readonly subsDone = computed(() => this.subs().filter((s) => s.d).length);
  protected readonly subsPercent = computed(() => percent(this.subsDone(), this.subs().length));

  protected readonly meta = computed<MetaPart[]>(() => {
    const t = this.task(), subs = this.subs();
    const goals = linksOf(t).flatMap((l) => this.goals.get(l.goal)?.title ?? []);
    const parts: Array<MetaPart | false | undefined | ''> = [
      !!t.date && t.date < todayKey() && !t.done && { text: 'فات ميعادها', cls: 'late' },
      this.showDate() && !!t.date && { text: formatDay(fromDayKey(t.date)) },
      !!t.time && { text: formatTime(t.time) },
      !!t.pr && { text: PRIORITIES[t.pr], cls: 'tp p' + t.pr },
      !!t.cat && { text: t.cat },
      !!t.rep && { text: '↻ ' + REPEATS[t.rep] },
      subs.length > 0 && { text: `${arNum(this.subsDone())}/${arNum(subs.length)} خطوات` },
      goals.length > 0 && { text: '🎯 ' + goals.join('، '), user: true },
      !!t.post && { text: `اتأجلت ${arNum(t.post)}` },
    ];
    return parts.filter((p): p is MetaPart => !!p);
  });

  /** Old: submit data-f="tsub" */
  protected addStep(e: Event): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const x = String(new FormData(form).get('x') || '');
    if (!x.trim()) return;
    this.repo.addStep(this.task().k, x);
    form.reset();
  }

  /** Old: submit data-f="tedit" (closes the task after saving) */
  protected saveEdit(e: Event): void {
    e.preventDefault();
    this.repo.edit(this.task().k, readTaskFields(new FormData(e.target as HTMLFormElement)));
    this.view.openId.set(null);
  }
}

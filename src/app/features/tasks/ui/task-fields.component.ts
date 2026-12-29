import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, linkedSignal } from '@angular/core';
import { GoalsRepository, goalProgress, periodKey } from '../../goals/goals.api';
import { CATEGORIES, PRIORITIES, REPEATS, Task, completesGoal } from '../domain/task.model';

/**
 * The fields of the big task form (new and edit), placed inside a <form class="bform">.
 * Values are set as attributes (default values) so form.reset() brings them back.
 * Old: tFields(t)
 */
@Component({
  selector: 'app-task-fields',
  host: { style: 'display:contents' },
  template: `
    @let t = task();
    <input type="text" name="title" [attr.value]="t.title || ''" placeholder="المهمة" required maxlength="100" aria-label="المهمة">
    <div class="cfg"><label class="fld"><span>اليوم</span><input type="date" name="date" [attr.value]="t.date || ''"></label><label class="fld"><span>الساعة (اختياري)</span><input type="time" name="time" [attr.value]="t.time || ''"></label></div>
    <div class="cfg"><select name="pr" aria-label="الأولوية">
      @for (n of priorities; track $index) {
        <option [value]="$index" [attr.selected]="(t.pr || 0) === $index ? '' : null">{{ n }}</option>
      }
    </select><select name="cat" aria-label="التصنيف"><option value="">من غير تصنيف</option>
      @for (c of categories; track c) {
        <option [attr.selected]="t.cat === c ? '' : null">{{ c }}</option>
      }
    </select></div>
    <div class="cfg"><select name="rep" aria-label="التكرار"><option value="">مرة واحدة</option>
      @for (r of repeats; track r[0]) {
        <option [value]="r[0]" [attr.selected]="t.rep === r[0] ? '' : null">{{ r[1] }}</option>
      }
    </select><select name="goal" aria-label="تزوّد هدف" (change)="goalId.set($any($event.target).value)"><option value="">مش مربوطة بهدف</option>
      @for (g of goals(); track g.k) {
        <option data-u [value]="g.k" [attr.selected]="t.goal === g.k ? '' : null">{{ g.title }}</option>
      }
    </select></div>
    @if (goal(); as g) {
      <label class="fld"><span>المهمة دي بالنسبة للهدف</span><select name="gp">
        <option value="part" [attr.selected]="completes() ? null : ''">جزء من الهدف، والهدف يفضل مفتوح</option>
        <option value="all" [attr.selected]="completes() ? '' : null">{{ (g.n || 0) > 1 ? 'لما أخلصها تزوّد عدّاد الهدف ١' : 'لما أخلصها الهدف كله يبقى خلص' }}</option>
      </select></label>
    }
  `,
})
export class TaskFieldsComponent {
  readonly task = input<Partial<Task>>({});

  private readonly goalsRepo = inject(GoalsRepository);
  protected readonly priorities = PRIORITIES;
  protected readonly categories = CATEGORIES;
  protected readonly repeats = Object.entries(REPEATS);

  /** The goal chosen in the form, to ask what the task does to it. */
  protected readonly goalId = linkedSignal(() => this.task().goal || '');
  protected readonly goal = computed(() => this.goals().find((g) => g.k === this.goalId()));
  protected readonly completes = computed(() =>
    completesGoal(this.goalId() === this.task().goal ? this.task() : {}, this.goal()?.n),
  );

  constructor() {
    // form.reset() empties the select without a change event.
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, destroyed = inject(DestroyRef);
    afterNextRender(() => {
      const form = el.closest('form'), back = () => this.goalId.set(this.task().goal || '');
      form?.addEventListener('reset', back);
      destroyed.onDestroy(() => form?.removeEventListener('reset', back));
    });
  }

  /** Current counted goals that are not finished (plus the one already linked). Old: tGoals(cur) */
  protected readonly goals = computed(() => {
    const now = new Date(), cur = this.task().goal;
    return [
      ...this.goalsRepo.goalsIn('week', periodKey('week', now)),
      ...this.goalsRepo.goalsIn('month', periodKey('month', now)),
      ...this.goalsRepo.goalsIn('year', periodKey('year', now)),
    ].filter((g) => g.n && (goalProgress(g) < 100 || g.k === cur));
  });
}

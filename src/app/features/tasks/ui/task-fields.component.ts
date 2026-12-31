import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { fromDayKey, todayKey } from '../../../core/utils/date.utils';
import { GoalPeriod, GoalsRepository, goalOf, goalProgress, periodKey } from '../../goals/goals.api';
import { GOAL_PERIODS, PERIOD_NAME } from '../../goals/domain/goal.model';
import { TasksRepository } from '../data/tasks.repository';
import { CATEGORIES, PRIORITIES, REPEATS, Task, completesGoal, linksOf } from '../domain/task.model';

/**
 * The fields of the big task form (new and edit), placed inside a <form class="bform">.
 * Old: tFields(t)
 */
@Component({
  selector: 'app-task-fields',
  host: { style: 'display:contents' },
  template: `
    @let t = task();
    <input type="text" name="title" [attr.value]="t.title || ''" placeholder="المهمة" required maxlength="100" aria-label="المهمة">
    <div class="cfg"><label class="fld"><span>اليوم</span><input type="date" name="date" [attr.value]="t.date || ''" (change)="day.set($any($event.target).value)"></label><label class="fld"><span>الساعة (اختياري)</span><input type="time" name="time" [attr.value]="t.time || ''"></label></div>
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
    </select></div>
    <div class="tgl">
      <b>بتخدم أنهي هدف؟ <small>{{ any() ? 'تقدر تربطها بهدف في الأسبوع والشهر والسنة مع بعض' : 'لسه مفيش أهداف في الفترة دي. ضيفها من صفحة الأهداف وهتظهر هنا.' }}</small></b>
      @for (x of periods(); track x.p) {
        <div class="cfg"><label class="fld"><span>هدف {{ names[x.p] }}</span><select [name]="'goal-' + x.p" (change)="pick(x.p, $any($event.target).value)"><option value="">مش مربوطة</option>
          @for (g of x.goals; track g.k) {
            <option data-u [value]="g.k" [selected]="g.k === x.goal?.k">{{ g.title }}</option>
          }
        </select></label>
        @if (x.goal; as g) {
          <label class="fld"><span>لما أخلصها</span><select [name]="'gp-' + x.p">
            <option value="part" [selected]="!x.completes">خطوة فيه بس</option>
            <option value="all" [selected]="x.completes">{{ (g.n || 0) > 1 ? 'العدّاد يزيد ١' : 'الهدف كله يخلص' }}</option>
          </select></label>
        }
        </div>
      }
    </div>
  `,
})
export class TaskFieldsComponent {
  readonly task = input<Partial<Task>>({});

  private readonly goalsRepo = inject(GoalsRepository);
  private readonly tasks = inject(TasksRepository);
  protected readonly priorities = PRIORITIES;
  protected readonly categories = CATEGORIES;
  protected readonly repeats = Object.entries(REPEATS);

  protected readonly names = PERIOD_NAME;

  /** The day in the form: a task for next week is offered next week's goals. */
  protected readonly day = linkedSignal(() => this.task().date || '');
  /** The goal chosen for each period. */
  private readonly picked = linkedSignal<Partial<Record<GoalPeriod, string>>>(() => {
    const out: Partial<Record<GoalPeriod, string>> = {};
    for (const l of linksOf(this.task())) {
      const g = this.goalsRepo.get(l.goal);
      if (g) out[goalOf(g).p] ??= g.k;
    }
    return out;
  });

  /** Each period with its unfinished goals (and the one already linked), when it has any. */
  protected readonly periods = computed(() => {
    const today = todayKey(), when = fromDayKey(this.day() > today ? this.day() : today), links = linksOf(this.task());
    return GOAL_PERIODS.map((p) => {
      const goals = this.goalsRepo.goalsIn(p, periodKey(p, when)).filter((g) => g.n && goalProgress(g) < 100);
      for (const l of links) {
        const g = this.goalsRepo.get(l.goal);
        if (g && goalOf(g).p === p && !goals.some((x) => x.k === g.k)) goals.unshift(g);
      }
      const goal = goals.find((g) => g.k === this.picked()[p]);
      return { p, goals, goal, completes: !!goal && completesGoal(links.find((l) => l.goal === goal.k) ?? {}, goal.n) };
    }).filter((x) => x.goals.length);
  });
  protected readonly any = computed(() => this.periods().length > 0);

  /** Choosing a goal also fills the other periods, when empty, with what its last task was linked to. */
  protected pick(p: GoalPeriod, goal: string): void {
    const next = { ...this.picked(), [p]: goal };
    if (goal) {
      const last = this.tasks.all()
        .filter((t) => linksOf(t).length > 1 && linksOf(t).some((l) => l.goal === goal))
        .sort((a, b) => (b.t || 0) - (a.t || 0))[0];
      for (const x of this.periods())
        if (!next[x.p]) next[x.p] = x.goals.find((g) => last && linksOf(last).some((l) => l.goal === g.k))?.k;
    }
    this.picked.set(next);
  }
}

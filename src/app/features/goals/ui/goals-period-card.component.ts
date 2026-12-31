import { Component, computed, inject, signal } from '@angular/core';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { arNum } from '../../../core/utils/number.utils';
import { GoalsRepository } from '../data/goals.repository';
import { GoalsViewState } from '../data/goals-view.state';
import { AREAS, GOAL_PERIODS, Goal, GoalPeriod, PERIOD_PREV, PERIOD_UNIT, goalOf, goalProgress, goalsAverage, periodKey, shiftPeriod } from '../domain/goal.model';
import { TasksRepository } from '../../tasks/data/tasks.repository';
import { GoalRowComponent } from './goal-row.component';
import { GoalTasksComponent } from './goal-tasks.component';

const areaOf = (g: Goal) => g.area || 'من غير نوع';

/** The goals of the shown period, "carry over" button and the "هدف جديد" popup. Old: main card of vGoals */
@Component({
  selector: 'section[appGoalsPeriodCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  imports: [AddButtonComponent, SheetComponent, GoalRowComponent, GoalTasksComponent],
  template: `
    <h2>{{ goals().length ? 'خلصت ' + ar(doneCount()) + ' من ' + ar(goals().length) : 'مفيش أهداف' }} <small>{{ goals().length ? 'متوسط التقدّم ' + ar(avg()) + '٪' : '' }}</small><button appAdd="هدف جديد" (click)="adding.set(true)"></button></h2>
    @if (goals().length) {
      <div class="bar" style="margin:-4px 0 6px"><span [style.width.%]="avg()"></span></div>
    }
    @if (areasUsed().length) {
      <div class="chips gflt" role="group" aria-label="نوع الهدف">
        <button type="button" class="chip" [class.on]="!filter()" (click)="area.set('')">الكل ({{ ar(all().length) }})</button>
        @for (a of areasUsed(); track a.name) {
          <button type="button" class="chip" [class.on]="filter() === a.name" (click)="area.set(a.name)">{{ a.name }} ({{ ar(a.n) }})</button>
        }
      </div>
    }
    @for (g of goals(); track g.k) {
      <div appGoalRow [goal]="g" (edit)="editing.set(g)"></div>
      @if (tasks.tasksByGoal()[g.k]) {
        <div [appGoalTasks]="g.k"></div>
      }
    } @empty {
      <div class="empty">{{ emptyText() }}</div>
    }
    @if (isCurrentOrFuture() && previousLeft().length) {
      <div class="add" style="margin-top:10px"><button class="btn ghost" (click)="carry()">انقل {{ ar(previousLeft().length) }} {{ previousLeft().length === 1 ? 'هدف' : 'أهداف' }} ما خلصتش من {{ prevName() }}</button></div>
    }
    <app-sheet title="هدف جديد" [(open)]="adding">
      <form class="bform" style="margin-top:12px" (submit)="save($event)"><input type="text" name="title" [placeholder]="placeholder()" required maxlength="80" aria-label="الهدف">
        <div class="cfg"><select name="area" aria-label="المجال">
          @for (a of areas; track a) {
            <option [attr.selected]="filter() === a ? '' : null">{{ a }}</option>
          }
        </select><input type="number" name="n" min="1" max="10000" inputmode="numeric" placeholder="العدد (اختياري)" aria-label="العدد المطلوب، اختياري"></div>
        <button class="btn">ضيف هدف {{ unit() }}</button></form>
    </app-sheet>
    <app-sheet title="عدّل الهدف" [open]="!!editing()" (openChange)="!$event && editing.set(null)">
      @if (editing(); as g) {
        <form class="bform" (submit)="saveEdit($event, g)"><label class="fld"><span>الهدف</span><input type="text" name="title" [value]="g.title" required maxlength="80"></label>
          <div class="cfg"><label class="fld"><span>النوع</span><select name="area">
            @for (a of areas; track a) {
              <option [selected]="g.area === a">{{ a }}</option>
            }
          </select></label><label class="fld"><span>العدد (اختياري)</span><input type="number" name="n" min="1" max="10000" inputmode="numeric" [value]="(g.n || 0) > 1 ? g.n : ''"></label></div>
          <label class="fld"><span>المدة</span><select name="p">
            @for (p of periods; track p) {
              <option [value]="p" [selected]="periodOf(g) === p">{{ units[p] }}</option>
            }
          </select></label>
          <button class="btn">احفظ</button></form>
      }
    </app-sheet>
    <p class="note">لو الهدف ليه عدد (٣ ختمات، ٤ كتب، ١٠ أيام جيم) اكتبه، وعلّم بـ + كل ما تعمل واحدة. من غير عدد بيبقى هدف تعلّم عليه لما يخلص. وأي مهمة تربطها بالهدف من صفحة المهام بتظهر تحته هنا لوحدها.</p>
  `,
})
export class GoalsPeriodCardComponent {
  private readonly repo = inject(GoalsRepository);
  private readonly view = inject(GoalsViewState);
  protected readonly tasks = inject(TasksRepository);
  protected readonly ar = arNum;
  protected readonly areas = AREAS;
  protected readonly adding = signal(false);

  private readonly pk = computed(() => periodKey(this.view.period(), this.view.anchor()));
  protected readonly all = computed(() => this.repo.goalsIn(this.view.period(), this.pk()));
  /** The types that have goals in this period, for the filter chips. Old goals may have no type, or one not in AREAS. */
  protected readonly areasUsed = computed(() => {
    const names = this.all().map(areaOf);
    return [...new Set([...AREAS, ...names])].map((name) => ({ name, n: names.filter((x) => x === name).length })).filter((a) => a.n);
  });
  protected readonly area = signal('');
  /** The chosen type, or '' when it has no goals here. */
  protected readonly filter = computed(() => (this.areasUsed().some((a) => a.name === this.area()) ? this.area() : ''));
  protected readonly goals = computed(() => this.all().filter((g) => !this.filter() || areaOf(g) === this.filter()));
  /** The goal in the edit popup. */
  protected readonly editing = signal<Goal | null>(null);
  protected readonly periods = GOAL_PERIODS;
  protected readonly units = PERIOD_UNIT;
  protected readonly periodOf = (g: Goal) => goalOf(g).p;
  protected readonly doneCount = computed(() => this.goals().filter((g) => goalProgress(g) >= 100).length);
  protected readonly avg = computed(() => goalsAverage(this.goals()));
  /** Old: cur || fut */
  protected readonly isCurrentOrFuture = computed(() => this.pk() >= periodKey(this.view.period(), new Date()));
  /** Old: pp */
  protected readonly previousLeft = computed(() => {
    const p = this.view.period();
    return this.repo.unfinished(p, periodKey(p, shiftPeriod(p, this.view.anchor(), -1)));
  });
  protected readonly prevName = computed(() => PERIOD_PREV[this.view.period()]);
  protected readonly unit = computed(() => PERIOD_UNIT[this.view.period()]);

  protected readonly emptyText = computed(() => {
    const p = this.view.period();
    if (!this.isCurrentOrFuture()) return 'ما كانش فيه أهداف الفترة دي.';
    return `حط ${p === 'week' ? '٢ أو ٣ أهداف صغيرة للأسبوع ده' : p === 'month' ? 'أهداف الشهر ده' : 'أهدافك الكبيرة للسنة'}.`;
  });

  protected readonly placeholder = computed(() => {
    const p = this.view.period();
    return p === 'week' ? 'مثلًا: أخلص سورة البقرة' : p === 'month' ? 'مثلًا: أقرأ ٢ كتاب' : 'مثلًا: أختم القرآن ٣ مرات';
  });

  protected carry(): void {
    this.repo.carryOver(this.view.period(), this.pk(), this.previousLeft());
  }

  protected saveEdit(e: Event, g: Goal): void {
    e.preventDefault();
    const v = new FormData(e.target as HTMLFormElement), title = String(v.get('title') || '').trim();
    if (!title) return;
    this.repo.edit(g.k, { title, area: String(v.get('area') || ''), n: Math.max(0, parseInt(String(v.get('n'))) || 0), p: String(v.get('p')) as GoalPeriod });
    this.editing.set(null);
  }

  /** Old: submit data-f="goal" */
  protected save(e: Event): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const v = new FormData(form);
    const title = String(v.get('title') || '').trim();
    if (!title) return;
    const n = Math.max(1, parseInt(String(v.get('n'))) || 1);
    this.repo.add(title, String(v.get('area') || ''), n, this.view.period(), this.pk());
    form.reset();
    this.adding.set(false);
  }
}

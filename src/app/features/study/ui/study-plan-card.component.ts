import { Component, computed, inject, input, model, signal } from '@angular/core';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { addDays, fromDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { PomodoroService } from '../data/pomodoro.service';
import { StudyRepository } from '../data/study.repository';
import { StudyPlan } from '../domain/study.models';
import { formatHours, planMinutes, planPercent, planTotalMinutes, studyPace } from '../domain/study.rules';
import { StudyPhaseRowComponent } from './study-phase-row.component';
import { StudyPlanSheetComponent } from './study-plan-sheet.component';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

const fD = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
const fDY = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });

/**
 * A study plan [planCard]: progress, expected finish date, what is needed per day
 * to meet the deadline, its phases, and editing or deleting it.
 */
@Component({
  selector: 'section[appStudyPlanCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  imports: [ZeroBadgeDirective, AddButtonComponent, RowActionsComponent, SheetComponent, StudyPhaseRowComponent, StudyPlanSheetComponent],
  template: `
    <h2><span data-u>{{ plan().name }}</span><span class="hact"><app-row-actions [name]="plan().name" (edit)="plans.edit(plan())" (remove)="repo.deletePlan(plan().k)" /><button appAdd="مرحلة جديدة" (click)="addingPhase.set(true)"></button></span></h2>
    <div class="bkh"><div><small style="color:var(--mut)">{{ fH(done()) }} من {{ ar(total() / 60) }} ساعة · فاضل {{ fH(left()) }}</small></div><span class="big" style="font-size:32px">{{ ar(pct()) }}٪</span></div>
    <div class="bar" style="margin:10px 0"><span [style.width.%]="pct()"></span></div>
    <p class="note" style="margin:0">{{ eta() }}</p>
    @if (need(); as n) {
      <p class="note" style="margin:4px 0 0">عشان تلحق {{ n.date }} محتاج <b>{{ n.perDay }}</b> في اليوم ({{ ar(cfg().days) }} أيام في الأسبوع)</p>
    }
    <div style="margin-top:10px">
      @for (x of plan().phases || []; track x.id) {
        <div appStudyPhaseRow [plan]="plan()" [phase]="x" [(openId)]="openPhase"></div>
      } @empty {
        <div class="empty">دوس + وضيف مراحل للخطة.</div>
      }
    </div>
    <app-study-plan-sheet #plans />
    <app-sheet title="مرحلة جديدة" [(open)]="addingPhase">
      @if (addingPhase()) {
        <form class="bform" (submit)="addPhase($event)"><label class="fld"><span>اسم المرحلة</span><input type="text" name="n" required maxlength="60"></label><label class="fld"><span>الساعات</span><input type="number" name="h" min="0" inputmode="numeric"></label><button class="btn">ضيف</button></form>
      }
    </app-sheet>
  `,
})
export class StudyPlanCardComponent {
  readonly plan = input.required<StudyPlan>();
  /** Open phase on the page [sOpen] */
  readonly openPhase = model<string | null>(null);

  protected readonly repo = inject(StudyRepository);
  private readonly pomo = inject(PomodoroService);
  protected readonly ar = arNum;
  protected readonly fH = formatHours;
  protected readonly cfg = this.repo.config;
  protected readonly addingPhase = signal(false);

  protected readonly total = computed(() => planTotalMinutes(this.plan()));
  protected readonly done = computed(() => planMinutes(this.repo.sessions(), this.plan().k));
  protected readonly left = computed(() => Math.max(0, this.total() - this.done()));
  protected readonly pct = computed(() => planPercent(this.repo.sessions(), this.plan()));

  /** When the plan will be finished at the current pace. */
  protected readonly eta = computed(() => {
    const today = fromDayKey(this.pomo.todayKey());
    const pace = studyPace(this.repo.sessions(), this.plan().k, today);
    if (this.left() <= 0 && this.total()) return 'خلصت ساعات الخطة كلها. تحياتي!';
    if (pace > 0) {
      const end = addDays(today, Math.ceil(this.left() / pace));
      return `بمعدلك (${formatHours(pace)} في اليوم) هتخلص حوالي ${end.getFullYear() !== today.getFullYear() ? fDY(end) : fD(end)}`;
    }
    return 'سجّل أول جلسة وهحسبلك هتخلص إمتى.';
  });

  /**
   * Hours per study day needed to meet the deadline. The old code also had a
   * "الميعاد عدّى" branch, but it could never show (days left is at least 1).
   */
  protected readonly need = computed(() => {
    const due = this.plan().due;
    if (!due || this.left() <= 0) return null;
    const daysLeft = Math.max(1, Math.round((+fromDayKey(due) - +fromDayKey(this.pomo.todayKey())) / 864e5));
    const studyDays = Math.max(1, Math.round((daysLeft * this.cfg().days) / 7));
    return { date: fD(fromDayKey(due)), perDay: formatHours(this.left() / studyDays) };
  });

  protected addPhase(e: Event): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement, v = new FormData(form);
    this.repo.addPhase(this.plan().k, String(v.get('n') ?? ''), String(v.get('h') ?? ''));
    this.addingPhase.set(false);
  }
}

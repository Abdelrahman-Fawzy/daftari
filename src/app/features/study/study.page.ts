import { Component, inject, signal } from '@angular/core';
import { PageTabsService } from '../../layout/page-tabs/page-tabs.service';
import { AddButtonComponent } from '../../shared/components/add-button/add-button.component';
import { arNum } from '../../core/utils/number.utils';
import { PomodoroService } from './data/pomodoro.service';
import { StudyRepository } from './data/study.repository';
import { PomodoroBoxComponent } from './ui/pomodoro-box.component';
import { StudyExamsCardComponent } from './ui/study-exams-card.component';
import { StudyPlanCardComponent } from './ui/study-plan-card.component';
import { StudyPlanSheetComponent } from './ui/study-plan-sheet.component';
import { StudyReviewCardComponent } from './ui/study-review-card.component';
import { StudySessionCardComponent } from './ui/study-session-card.component';
import { StudySummaryCardComponent } from './ui/study-summary-card.component';

/** The study page [vStudy]. */
@Component({
  selector: 'app-study-page',
  host: { style: 'display:contents' },
  imports: [
    PomodoroBoxComponent, StudySummaryCardComponent, StudySessionCardComponent, StudyReviewCardComponent,
    StudyExamsCardComponent, StudyPlanCardComponent, StudyPlanSheetComponent, AddButtonComponent,
  ],
  template: `
    <div class="mhead"><h2>المذاكرة</h2></div>
    @switch (tabs.current()) {
      @case ('review') {
        <div class="grid">
          <section appStudyReviewCard></section>
          <section appStudyExamsCard></section>
        </div>
      }
      @case ('plans') {
        <div class="grid">
          <section class="card" style="grid-column:1/-1"><h2>خطط المذاكرة <small>{{ repo.plans().length ? ar(repo.plans().length) : '' }}</small><button appAdd="خطة مذاكرة جديدة" (click)="plans.add()"></button></h2>
            @if (!repo.plans().length) {<div class="empty">دوس + واعمل خطة، وقسّمها مراحل ودروس.</div>}
            <app-study-plan-sheet #plans />
          </section>
          @for (p of repo.plans(); track p.k) {
            <section appStudyPlanCard [plan]="p" [(openPhase)]="openPhase"></section>
          }
        </div>
      }
      @default {
        <div class="pmwrap">
          <app-pomodoro-box />
          <div class="pmo">
            <button class="btn ghost" [disabled]="!!pomo.current()" (click)="pomo.cycleLength()">⏱ مدة الجلسة: {{ ar(pomo.nextLength()) }} دقيقة</button>
          </div>
        </div>
        <section appStudySummaryCard></section>
        <div class="grid" style="margin-top:14px"><section appStudySessionCard></section></div>
      }
    }
  `,
})
export class StudyPage {
  protected readonly tabs = inject(PageTabsService);
  protected readonly repo = inject(StudyRepository);
  protected readonly pomo = inject(PomodoroService);
  protected readonly ar = arNum;

  /** Open phase "<planKey>|<phaseId>" [sOpen]. */
  protected readonly openPhase = signal<string | null>(null);
}

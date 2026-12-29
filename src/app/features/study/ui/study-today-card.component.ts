import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { arNum, arNum1, percent } from '../../../core/utils/number.utils';
import { PomodoroService } from '../data/pomodoro.service';
import { StudyRepository } from '../data/study.repository';
import { dueReviews } from '../domain/study.rules';
import { PomodoroBoxComponent } from './pomodoro-box.component';

/**
 * The day's study card for the home page [vStudyToday(k)]: minutes vs goal,
 * the timer and up to 5 reviews (timer and reviews only for today).
 *   <section appStudyTodayCard [dayKey]="k"></section>
 */
@Component({
  selector: 'section[appStudyTodayCard]',
  host: { class: 'card' },
  imports: [RouterLink, PomodoroBoxComponent],
  template: `
    @if (empty()) {
      <h2>المذاكرة</h2><div class="empty">ابدأ خطة مذاكرة من <a routerLink="/study">تبويب المذاكرة</a>.</div>
    } @else {
      <h2>المذاكرة <small>{{ ar1(minutes() / 60) }} من {{ ar1(repo.config().daily / 60) }} ساعة</small></h2><div class="bar" style="margin:-4px 0 10px"><span [style.width.%]="pc(min(minutes(), repo.config().daily), repo.config().daily)"></span></div>
      @if (isToday()) {
        <app-pomodoro-box />
      }
      @if (due().length) {
        <h3 class="msh">مراجعة النهارده <small>{{ ar(due().length) }}</small></h3>
        @for (o of due().slice(0, 5); track o.id) {
          <div class="row"><span class="t"><span data-u>{{ o.lesson.n }}</span>@if (o.from) {<small data-u>{{ o.from }}</small>}</span><button class="btn ghost" (click)="repo.markReviewed(o)">راجعته</button></div>
        }
      }
    }
  `,
})
export class StudyTodayCardComponent {
  readonly dayKey = input.required<string>();

  protected readonly repo = inject(StudyRepository);
  private readonly pomo = inject(PomodoroService);
  protected readonly ar = arNum;
  protected readonly ar1 = arNum1;
  protected readonly pc = percent;
  protected readonly min = Math.min;

  protected readonly minutes = computed(() => this.repo.minutesOn(this.dayKey()));
  protected readonly isToday = computed(() => this.dayKey() === this.pomo.todayKey());
  protected readonly empty = computed(() => this.repo.isEmpty(this.dayKey()));
  protected readonly due = computed(() => (this.isToday() ? dueReviews(this.repo.reviews(), this.pomo.todayKey()) : []));
}

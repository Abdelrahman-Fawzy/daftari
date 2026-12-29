import { Component, computed, inject } from '@angular/core';
import { addDays, fromDayKey, toDayKey, weekRange } from '../../../core/utils/date.utils';
import { arNum, arNum1, percent } from '../../../core/utils/number.utils';
import { PomodoroService } from '../data/pomodoro.service';
import { StudyRepository } from '../data/study.repository';
import { formatHours, studyStreak } from '../domain/study.rules';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** One bar of the week chart [weekBars]. */
interface WeekBar {
  key: string;
  title: string;
  height: number;
  day: string;
  today: boolean;
  future: boolean;
  hit: boolean;
}

/**
 * Today / this week / streak / total, the week bars and the daily goal settings
 * (top card of vStudy).
 */
@Component({
  selector: 'section[appStudySummaryCard]',
  host: { class: 'card' },
  imports: [ZeroBadgeDirective],
  template: `
    <div class="kpis">
      <div><small>النهارده</small><span class="big">{{ ar1(today() / 60) }}</span> من {{ ar1(cfg().daily / 60) }} ساعة<div class="bar"><span [style.width.%]="pc(min(today(), cfg().daily), cfg().daily)"></span></div></div>
      <div><small>الأسبوع ده</small><span class="big">{{ ar1(week() / 60) }}</span> من {{ ar1(weekGoal() / 60) }} ساعة<div class="bar"><span [style.width.%]="pc(min(week(), weekGoal()), weekGoal())" style="background:var(--goldfill)"></span></div></div>
      <div><small>أيام ورا بعض</small><span class="big">{{ ar(streak()) }}</span> يوم</div>
      <div><small>كل اللي ذاكرته</small><span class="big">{{ ar1(all() / 60) }}</span> ساعة</div>
    </div>
    <div class="cols week" role="img" aria-label="مذاكرة الأسبوع" style="height:140px">
      @for (b of bars(); track b.key) {
        <div class="col {{ b.today ? 'tod' : '' }} {{ b.future ? 'fut' : '' }} {{ b.hit ? 'hit' : '' }}" [title]="b.title"><i [style.height.%]="b.height"></i><small>{{ b.day }}</small></div>
      }
    </div>
    <div class="cfg" style="margin-top:12px">
      <label class="fld"><span>هدفي في اليوم (ساعات)</span><input type="number" min="0.25" step="0.25" [value]="cfg().daily / 60" (change)="repo.setConfig('daily', $any($event.target).value)"></label>
      <label class="fld"><span>أيام في الأسبوع</span><input type="number" min="1" max="7" [value]="cfg().days" (change)="repo.setConfig('days', $any($event.target).value)"></label>
    </div>
  `,
})
export class StudySummaryCardComponent {
  protected readonly repo = inject(StudyRepository);
  private readonly pomo = inject(PomodoroService);
  protected readonly ar = arNum;
  protected readonly ar1 = arNum1;
  protected readonly pc = percent;
  protected readonly min = Math.min;

  protected readonly cfg = this.repo.config;
  protected readonly today = computed(() => this.repo.minutesOn(this.pomo.todayKey()));
  protected readonly all = computed(() => this.repo.sessions().reduce((a, s) => a + (+s.min || 0), 0));
  protected readonly weekGoal = computed(() => this.cfg().daily * this.cfg().days);
  protected readonly streak = computed(() => studyStreak(this.repo.sessions(), fromDayKey(this.pomo.todayKey())));

  private readonly weekDays = computed(() => {
    const [from] = weekRange(fromDayKey(this.pomo.todayKey()));
    return Array.from({ length: 7 }, (_, i) => addDays(from, i));
  });

  protected readonly week = computed(() => this.weekDays().reduce((a, d) => a + this.repo.minutesOn(toDayKey(d)), 0));

  /** [weekBars] */
  protected readonly bars = computed<WeekBar[]>(() => {
    const daily = this.cfg().daily, tk = this.pomo.todayKey();
    const values = this.weekDays().map((d) => this.repo.minutesOn(toDayKey(d)));
    const max = Math.max(daily, ...values);
    return this.weekDays().map((d, i) => {
      const k = toDayKey(d), v = values[i];
      return {
        key: k,
        title: `${d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' })}: ${formatHours(v)}`,
        height: Math.max(v ? 3 : 1, (v / max) * 100),
        day: d.toLocaleDateString('ar-EG', { weekday: 'short' }),
        today: k === tk,
        future: k > tk,
        hit: v >= daily,
      };
    });
  });
}

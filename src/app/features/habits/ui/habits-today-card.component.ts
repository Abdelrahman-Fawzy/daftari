import { Component, computed, inject, input } from '@angular/core';
import { PageTabsService } from '../../../layout/page-tabs/page-tabs.service';
import { RouterLink } from '@angular/router';
import { CalendarService } from '../../../core/state/calendar.service';
import { fromDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { HabitsService } from '../data/habits.service';
import { HABIT_TIMES, HABIT_TIME_ORDER } from '../domain/habit.model';
import * as R from '../domain/habit-rules';
import { HabitTodayRowComponent } from './habit-today-row.component';

/**
 * Today's habits card (on the habits page and the home page). Old: vHabitsToday(k)
 *   <section appHabitsTodayCard [dayKey]="k"></section>
 * Without dayKey it follows the day chosen in the header.
 */
@Component({
  selector: 'section[appHabitsTodayCard]',
  imports: [HabitTodayRowComponent, RouterLink],
  host: { class: 'card hcards' },
  template: `
    <h2>العادات <small>{{ ar(doneCount()) }} من {{ ar(due().length) }}</small></h2>
    @if (due().length) {
      @for (g of groups(); track g.t) {
        @if (multi()) {<h3 class="msh">{{ times[g.t] }}</h3>}
        <div class="hcl">
          @for (h of g.hs; track h.id) {<div appHabitTodayRow [habit]="h" [dayKey]="k()"></div>}
        </div>
      }
    } @else if (allPaused()) {
      <div class="empty">كل عاداتك متوقفة مؤقتًا. شغّلها من <a routerLink="/habits" (click)="tabs.select('list')">عاداتك</a> لما تحب.</div>
    } @else {
      <div class="empty">ضيف عاداتك من <a routerLink="/habits" (click)="tabs.select('list')">عاداتك</a>.</div>
    }
    @if (off()) {<p class="note">{{ ar(off()) }} {{ off() === 1 ? 'عادة مش عليك' : 'عادات مش عليك' }} النهارده.</p>}
    <label class="fld" style="margin-top:10px"><span>ملاحظة على اليوم</span><input type="text" maxlength="140" [value]="note()" (change)="saveNote($event)" placeholder="مثلًا: ما رحتش الجيم عشان كنت تعبان"></label>
  `,
})
export class HabitsTodayCardComponent {
  protected readonly tabs = inject(PageTabsService);
  readonly dayKey = input<string>();

  private readonly habits = inject(HabitsService);
  private readonly cal = inject(CalendarService);
  protected readonly ar = arNum;
  protected readonly times = HABIT_TIMES;

  protected readonly k = computed(() => this.dayKey() ?? this.cal.dayKey());
  private readonly day = computed(() => this.habits.data().day(this.k()));
  protected readonly note = computed(() => this.day().note || '');

  /** Habits that already started and are not paused on this day. */
  private readonly active = computed(() => {
    const k = this.k();
    return this.habits.habits().filter((h) => !R.isPausedOn(h, k) && (!this.habits.start(h) || k >= this.habits.start(h)));
  });
  /** Of those, the ones on today's list ("N times a week" habits always show). */
  protected readonly due = computed(() => {
    const dt = fromDayKey(this.k());
    return this.active().filter((h) => R.isOnWeekday(h, dt));
  });
  protected readonly allPaused = computed(() => {
    const hs = this.habits.habits();
    return hs.length > 0 && hs.every((h) => R.isPausedOn(h, this.k()));
  });
  protected readonly off = computed(() => this.active().length - this.due().length);
  protected readonly doneCount = computed(() => this.due().filter((h) => this.habits.isDoneOnDay(h, this.day(), this.k())).length);

  /** Grouped by time of day; titles only when there is more than "أي وقت". */
  protected readonly groups = computed(() =>
    HABIT_TIME_ORDER.map((t) => ({ t, hs: this.due().filter((h) => (h.time || '') === t) })).filter((g) => g.hs.length),
  );
  protected readonly multi = computed(() => {
    const g = this.groups();
    return g.length > 1 || (!!g[0] && !!g[0].t);
  });

  protected saveNote(e: Event): void {
    this.habits.setNote(this.k(), (e.target as HTMLInputElement).value);
  }
}

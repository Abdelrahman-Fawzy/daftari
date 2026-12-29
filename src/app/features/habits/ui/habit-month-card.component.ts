import { Component, computed, inject, input } from '@angular/core';
import { CalendarService } from '../../../core/state/calendar.service';
import { daysOfMonth, toDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { HabitsService } from '../data/habits.service';
import * as R from '../domain/habit-rules';
import { IndexedHabit } from './habit-list-card.component';

/**
 * "متابعة الشهر": a table of habits × days of the month; tapping a cell changes the value.
 * Old: second card of vHabits() + data-a="hk".
 */
@Component({
  selector: 'section[appHabitMonthCard]',
  host: { class: 'card mg' },
  template: `
    <h2>متابعة الشهر</h2>
    @if (items().length) {
      <table><thead><tr><th></th>@for (d of days(); track $index) {<th>{{ ar(d.getDate()) }}</th>}</tr></thead><tbody>
        @for (r of rows(); track r.id) {
          <tr><th data-u>{{ r.name }}</th>@for (c of r.cells; track c.k) {<td><button [class]="c.cls" [disabled]="c.fut" (click)="habits.tap(c.k, r.id, 'c')" [attr.aria-label]="c.label" [attr.aria-pressed]="c.pressed">{{ c.text }}</button></td>}</tr>
        }
      </tbody></table><p class="note">للعادات اللي بعدد، كل دوسة بتزوّد واحد. وللعادة اللي عايز تبطّلها: دوسة = بعدت عنها (✓)، ودوستين = وقعت (✕)، وتالت دوسة تمسح.</p>
    } @else {
      <div class="empty">ضيف عادة الأول.</div>
    }
  `,
})
export class HabitMonthCardComponent {
  readonly items = input.required<IndexedHabit[]>();

  protected readonly habits = inject(HabitsService);
  private readonly cal = inject(CalendarService);
  protected readonly ar = arNum;

  protected readonly days = computed(() => daysOfMonth(this.cal.month()));

  protected readonly rows = computed(() => {
    const x = this.habits.data(), tk = toDayKey(new Date());
    return this.items().map(({ h }) => {
      const n = R.target(h), start = R.habitStart(h, x), quit = h.type === 'quit';
      const cells = this.days().map((d) => {
        const k = toDayKey(d), fut = k > tk, v = R.habitValue(x.day(k), h.id);
        const notDue = !R.isOnWeekday(h, d) || R.isPausedOn(h, k) || (!!start && k < start);
        const state = quit
          ? v === 1 ? 'slip' : v === 2 || (!fut && !(start && k < start) && k < x.quitCutoff) ? 'on' : ''
          : v >= n ? 'on' : v ? 'pt' : '';
        return {
          k,
          fut,
          cls: [state, fut ? 'fut' : '', k === tk ? 'tod' : '', notDue ? 'na' : ''].filter(Boolean).join(' '),
          label: `${h.name} ${R.shortDate(d)}`,
          pressed: quit ? v === 2 : v >= n,
          text: n > 1 && v && v < n && !quit ? arNum(v) : quit && v === 1 ? '✕' : '',
        };
      });
      return { id: h.id, name: h.name, cells };
    });
  });
}

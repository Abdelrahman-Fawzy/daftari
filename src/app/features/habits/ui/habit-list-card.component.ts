import { Component, computed, inject, input, signal } from '@angular/core';
import { CalendarService } from '../../../core/state/calendar.service';
import { addDays, daysOfMonth, formatDay, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { HabitsService } from '../data/habits.service';
import { HABIT_TIMES, Habit } from '../domain/habit.model';
import * as R from '../domain/habit-rules';
import { HabitFieldsComponent, readHabitForm } from './habit-fields.component';

/** A habit with its place in the full list (used to move / delete it). */
export interface IndexedHabit {
  h: Habit;
  i: number;
}

/**
 * "عاداتك": the list with streaks, order buttons, the edit form, and the "+ عادة جديدة" popup.
 * Old: first card of vHabits() + its events (hup, hdn, hed, hpz, hdel) and forms "habit" / "hedit".
 */
@Component({
  selector: 'section[appHabitListCard]',
  imports: [AddButtonComponent, RowActionsComponent, HabitFieldsComponent, SheetComponent],
  host: { class: 'card' },
  template: `
    <h2>عاداتك <small>{{ ar(all().length) }}{{ pausedCount() ? ' · ' + ar(pausedCount()) + ' متوقفة' : '' }}</small><button appAdd="عادة جديدة" (click)="adding.set(true)"></button></h2>
    @if (all().length) {
      <div class="chips hpall"><button type="button" class="chip" [disabled]="pausedCount() === all().length" (click)="habits.setAllPaused(true)">وقّف الكل مؤقتًا</button><button type="button" class="chip" [disabled]="!pausedCount()" (click)="habits.setAllPaused(false)">شغّل الكل دلوقتي</button></div>
      @if (pausedCount()) {
        <div class="mlim hres"><label for="hres"><b>شغّل المتوقف في ميعاد</b><small>{{ resumeText() }}</small></label>
          <input #d id="hres" type="date" [min]="tomorrow()" [value]="resumeDay()" (change)="habits.setResumeDay(d.value); d.value = resumeDay()">
          @if (resumeDay()) {<button type="button" class="btn ghost" (click)="habits.setResumeDay('')">الغي الميعاد</button>}
        </div>
      }
    }
    @for (r of rows(); track r.h.id) {
      <div class="trow" [class.paused]="r.paused">
        <div class="row"><span class="t"><b data-u>{{ r.h.name }}</b><small>{{ r.info }}</small>
          <small>@if (r.paused) {<span class="late">متوقفة مؤقتًا{{ r.back ? '، هترجع ' + r.back : '' }}</span>}{{ r.paused ? '' : r.stats }}@if (r.risk) { · <span class="late">في خطر</span>}</small></span>
          <app-row-actions [name]="r.h.name" (edit)="toggleEdit(r.h.id)" (remove)="habits.remove(r.i)">
            <button type="button" (click)="habits.togglePause(r.h.id)"><i aria-hidden="true">{{ r.paused ? '▶' : '⏸' }}</i>{{ r.paused ? 'رجّعها' : 'وقّفها مؤقتًا' }}</button>
            @if (r.i) {<button type="button" (click)="habits.move(r.i, -1)"><i aria-hidden="true">↑</i>طلّعها لفوق</button>}
            @if (r.i < all().length - 1) {<button type="button" (click)="habits.move(r.i, 1)"><i aria-hidden="true">↓</i>نزّلها لتحت</button>}
          </app-row-actions></div>
        @if (openId() === r.h.id) {
          <div class="tdet" style="padding-inline-start:0">
            <form class="bform" (submit)="saveEdit($event, r.h.id)">
              <app-habit-fields [habit]="r.h" />
              <button class="btn">احفظ</button>
            </form>
          </div>
        }
      </div>
    } @empty {
      <div class="empty">ضيف عادة من + أو من المقترحات تحت.</div>
    }
    <app-sheet title="عادة جديدة" [(open)]="adding">
      <form class="bform" style="margin-top:10px" (submit)="add($event)">
        <app-habit-fields />
        <button class="btn">ضيف</button>
      </form>
    </app-sheet>
    <p class="note">«أو عدد مرات في الأسبوع» لعادة زي الجيم ٣ مرات: أي ٣ أيام تكفي، والأيام التانية مش بتتحسب عليك.</p>
  `,
})
export class HabitListCardComponent {
  /** The habits shown (after the category filter). */
  readonly items = input.required<IndexedHabit[]>();

  protected readonly habits = inject(HabitsService);
  private readonly cal = inject(CalendarService);
  protected readonly ar = arNum;
  protected readonly all = this.habits.habits;
  /** Read again when the date changes, so a return date takes effect while the app is open. */
  private readonly paused = computed(() => {
    this.cal.today();
    return this.all().filter(R.isPausedNow);
  }, { equal: () => false });
  protected readonly pausedCount = computed(() => this.paused().length);

  protected readonly tomorrow = () => toDayKey(addDays(new Date(), 1));
  /** The return date of the paused habits, '' when they have none or different ones. */
  protected readonly resumeDay = computed(() => {
    const days = new Set(this.paused().map(R.resumeDay));
    return days.size === 1 ? [...days][0] : '';
  });
  protected readonly resumeText = computed(() =>
    this.resumeDay() ? 'هترجع لوحدها ' + formatDay(fromDayKey(this.resumeDay())) + '.' : 'اختار اليوم، والعادات المتوقفة هترجع لوحدها أول ما ييجي.',
  );

  /** Old: hOpen (the habit whose edit form is open). */
  protected readonly openId = signal<string | null>(null);
  /** The "عادة جديدة" popup. */
  protected readonly adding = signal(false);

  protected readonly rows = computed(() => {
    this.cal.today();
    const x = this.habits.data(), days = daysOfMonth(this.cal.month());
    return this.items().map(({ h, i }) => {
      const s = R.currentStreak(h, x), b = R.bestStreak(h, x), m = R.monthRate(h, days, x);
      return {
        h,
        i,
        paused: R.isPausedNow(h),
        back: R.resumeDay(h) && formatDay(fromDayKey(R.resumeDay(h))),
        risk: R.isAtRisk(h, x),
        info: [
          h.type === 'quit' ? 'عايز أبطّلها' : '',
          R.frequencyText(h),
          R.target(h) > 1 ? `${arNum(h.n!)} ${h.unit || ''} في اليوم` : '',
          h.time ? HABIT_TIMES[h.time] : '',
          h.cat || '',
        ]
          .filter(Boolean)
          .join(' · '),
        stats:
          `${h.type === 'quit' ? 'بعيد عنها' : 'دلوقتي'} ${arNum(s)} ${R.streakUnit(h)} · أطول سلسلة ${arNum(b)} · ` +
          (h.per ? `${arNum(m.d)} مرة الشهر ده` : `${arNum(m.d)} من ${arNum(m.s)} الشهر ده`),
      };
    });
  });

  protected toggleEdit(id: string): void {
    this.openId.set(this.openId() === id ? null : id);
  }

  protected saveEdit(e: Event, id: string): void {
    e.preventDefault();
    this.habits.edit(id, readHabitForm(e.target as HTMLFormElement));
    this.openId.set(null);
  }

  protected add(e: Event): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    this.habits.add(readHabitForm(form));
    form.reset();
    this.adding.set(false);
  }
}

import { Component, computed, inject, signal } from '@angular/core';
import { PageTabsService } from '../../layout/page-tabs/page-tabs.service';
import { SettingsService } from '../../core/settings/settings.service';
import { CalendarService } from '../../core/state/calendar.service';
import { MonthHeadComponent } from '../../shared/components/month-head/month-head.component';
import { HabitsService } from './data/habits.service';
import { HABIT_CATEGORIES } from './domain/habit.model';
import { HabitListCardComponent } from './ui/habit-list-card.component';
import { HabitMonthCardComponent } from './ui/habit-month-card.component';
import { HabitSuggestionsCardComponent } from './ui/habit-suggestions-card.component';
import { HabitYearCardComponent } from './ui/habit-year-card.component';
import { HabitsTodayCardComponent } from './ui/habits-today-card.component';

/**
 * العادات page. Old: VT(vHabits, k => vHabitsToday(k)):
 * today's card on top, then the month page (category chips, list + month table, year, suggestions).
 */
@Component({
  selector: 'app-habits-page',
  imports: [
    MonthHeadComponent,
    HabitsTodayCardComponent,
    HabitListCardComponent,
    HabitMonthCardComponent,
    HabitYearCardComponent,
    HabitSuggestionsCardComponent,
  ],
  host: { style: 'display:contents' },
  template: `
    @if (tabs.is('day') && showToday()) {
      <div class="grid gtop"><section appHabitsTodayCard [dayKey]="cal.dayKey()"></section></div>
    } @else {
      @if (tabs.is('month')) {<div appMonthHead title="العادات في"></div>}
      @if (cats().length) {
        <div class="chips" style="margin-bottom:12px">
          <button class="chip" [class.on]="!cat()" (click)="cat.set('')">الكل</button>
          @for (c of cats(); track c) {<button class="chip" [class.on]="cat() === c" (click)="cat.set(c)">{{ c }}</button>}
        </div>
      }
      @if (tabs.is('month')) {
        <div class="hgrid"><section appHabitMonthCard [items]="filtered()"></section></div>
        @if (habits.habits().length) {<section appHabitYearCard></section>}
      } @else {
        <div class="grid"><section appHabitListCard [items]="filtered()"></section></div>
        <section appHabitSuggestionsCard></section>
      }
    }
  `,
})
export class HabitsPage {
  protected readonly tabs = inject(PageTabsService);
  protected readonly habits = inject(HabitsService);
  protected readonly cal = inject(CalendarService);
  private readonly settings = inject(SettingsService);

  /** Old: hCat (category filter, '' = all). */
  protected readonly cat = signal('');

  protected readonly showToday = computed(() => this.settings.isSectionOn('habits') && this.habits.habits().length > 0);
  /** Categories that have at least one habit. */
  protected readonly cats = computed(() => HABIT_CATEGORIES.filter((c) => this.habits.habits().some((h) => h.cat === c)));
  protected readonly filtered = computed(() =>
    this.habits
      .habits()
      .map((h, i) => ({ h, i }))
      .filter((o) => !this.cat() || o.h.cat === this.cat()),
  );
}

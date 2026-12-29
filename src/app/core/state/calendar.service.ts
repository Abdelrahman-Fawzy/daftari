import { Injectable, computed, signal } from '@angular/core';
import { addDays, toDayKey } from '../utils/date.utils';

/**
 * The day and the month the user is looking at (the old app's `day` and `month`).
 * Shared by every page, so moving to yesterday on one page stays yesterday on the others.
 */
@Injectable({ providedIn: 'root' })
export class CalendarService {
  /** The day being recorded (header arrows, section day bar). */
  readonly day = signal(new Date());
  readonly dayKey = computed(() => toDayKey(this.day()));
  /** The real today. It moves by itself when the date changes while the app is open. */
  readonly today = signal(toDayKey(new Date()));
  readonly isToday = computed(() => this.dayKey() === this.today());

  /** The month shown by month headers ("الصلاة في ديسمبر ٢٠٢٦" with › ‹). */
  readonly month = signal(new Date());

  constructor() {
    setInterval(() => this.today.set(toDayKey(new Date())), 30000);
    // Back to the app on a new day: whoever was on today's page gets the new day.
    addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      const wasToday = this.isToday(), now = toDayKey(new Date());
      if (now === this.today()) return;
      this.today.set(now);
      if (wasToday) this.goToday();
    });
  }

  previousDay(): void {
    this.day.update((d) => addDays(d, -1));
  }

  nextDay(): void {
    if (!this.isToday()) this.day.update((d) => addDays(d, 1));
  }

  goToday(): void {
    this.today.set(toDayKey(new Date()));
    this.day.set(new Date());
  }

  previousMonth(): void {
    this.month.update((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1));
  }

  nextMonth(): void {
    this.month.update((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1));
  }
}

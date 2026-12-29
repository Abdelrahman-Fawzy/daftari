import { Component, computed, inject, input } from '@angular/core';
import { CalendarService } from '../../../core/state/calendar.service';
import { formatMonth } from '../../../core/utils/date.utils';

/**
 * The old mhead(title): "<title> ديسمبر ٢٠٢٦" with › ‹ to change the month.
 *   <div appMonthHead title="الصلاة في"></div>
 */
@Component({
  selector: 'div[appMonthHead]',
  host: { class: 'mhead' },
  template: `
    <h2>{{ title() }} {{ month() }}</h2>
    <button type="button" aria-label="الشهر اللي قبله" (click)="cal.previousMonth()">›</button>
    <button type="button" aria-label="الشهر اللي بعده" (click)="cal.nextMonth()">‹</button>
  `,
})
export class MonthHeadComponent {
  readonly title = input.required<string>();
  protected readonly cal = inject(CalendarService);
  protected readonly month = computed(() => formatMonth(this.cal.month()));
}

import { Component, computed, inject } from '@angular/core';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { CalendarService } from '../../../core/state/calendar.service';
import { daysOfMonth, formatMonth, isFuture, toDayKey, todayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { ReadingRepository } from '../data/reading.repository';
import { formatShortDay } from '../domain/reading.models';

interface DayColumn {
  key: string;
  future: boolean;
  today: boolean;
  hit: boolean;
  height: number;
  title: string;
  label: string;
}

/** Pages per day of the selected month as columns. Old: second card of vReading */
@Component({
  selector: 'section[appReadingMonthCard]',
  imports: [ArNumPipe],
  host: { class: 'card' },
  template: `
    <div class="mhead" style="margin:0 0 8px"><h2 style="font-size:20px">{{ monthName() }} <small style="font:500 14px 'IBM Plex Sans Arabic';color:var(--mut)">{{ stats().pages | arNum }} صفحة · قريت {{ stats().daysRead | arNum }} من {{ stats().past | arNum }} يوم</small></h2><button aria-label="الشهر اللي قبله" (click)="cal.previousMonth()">‹</button><button aria-label="الشهر اللي بعده" (click)="cal.nextMonth()">›</button></div>
    <div class="cols" role="img" aria-label="الصفحات كل يوم">@for (c of columns(); track c.key) {<div class="col" [class.fut]="c.future" [class.tod]="c.today" [class.hit]="c.hit" [title]="c.title"><i [style.height.%]="c.height"></i><small>{{ c.label }}</small></div>}</div>
    <p class="note">كل عمود يوم، وطوله عدد الصفحات. البرتقاني الأيام اللي وصلت فيها لهدفك.</p>
  `,
})
export class ReadingMonthCardComponent {
  protected readonly cal = inject(CalendarService);
  private readonly repo = inject(ReadingRepository);

  protected readonly monthName = computed(() => formatMonth(this.cal.month()));
  private readonly days = computed(() =>
    daysOfMonth(this.cal.month()).map((d) => ({ d, key: toDayKey(d), pages: this.repo.pagesOn(toDayKey(d)) })),
  );

  protected readonly stats = computed(() => {
    const past = this.days().filter((x) => !isFuture(x.d));
    return {
      pages: this.days().reduce((a, x) => a + x.pages, 0),
      past: past.length,
      daysRead: past.filter((x) => x.pages > 0).length,
    };
  });

  protected readonly columns = computed<DayColumn[]>(() => {
    const daily = this.repo.config().daily, tk = todayKey();
    const max = Math.max(daily, ...this.days().map((x) => x.pages));
    return this.days().map(({ d, key, pages }) => {
      const future = isFuture(d);
      return {
        key, future,
        today: key === tk,
        hit: pages >= daily,
        height: future ? 0 : Math.max(pages ? 3 : 1, (pages / max) * 100),
        title: `${formatShortDay(d)}: ${arNum(pages)} صفحة`,
        label: d.getDate() % 5 === 1 ? arNum(d.getDate()) : '',
      };
    });
  });
}

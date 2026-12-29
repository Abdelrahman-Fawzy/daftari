import { PageTabsService } from '../../../layout/page-tabs/page-tabs.service';
import { Component, computed, inject } from '@angular/core';
import { CalendarService } from '../../../core/state/calendar.service';
import { formatDay, formatMonth, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { JannahService } from '../data/jannah.service';
import { gardenParts } from '../domain/jannah-wording';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { LegendComponent } from './legend.component';

/** "الشهر" tab: what every day of the month earned, in words (old vJannah when jVw==='m'). */
@Component({
  selector: 'section[appJannahMonthCard]',
  imports: [LegendComponent, ArNumPipe],
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    <h2>{{ monthName() }} <small>سجّلت في {{ days().length | arNum }} يوم</small></h2>
    <app-jannah-legend [totals]="monthTotals()" />
    <div class="jmo">
      @for (d of days(); track d.k) {
        <button class="jmd" [class.on]="d.k === cal.dayKey()" (click)="openDay(d.k)"><b>{{ d.name }}</b><span class="jpt">@for (x of d.parts; track x) {<span>{{ x }}</span>}</span></button>
      } @empty {
        <div class="empty">لسه ما سجّلتش حاجة الشهر ده.</div>
      }
    </div>
    <p class="note">دوس على أي يوم تفتحه وتسجّل فيه.</p>
  `,
})
export class MonthCardComponent {
  private readonly tabs = inject(PageTabsService);
  protected readonly cal = inject(CalendarService);
  private readonly jannah = inject(JannahService);

  protected readonly monthName = computed(() => formatMonth(this.cal.day()));

  /** Days of the shown day's month, stopping at today. */
  private readonly keys = computed(() => {
    const day = this.cal.day(), y = day.getFullYear(), m = day.getMonth(), last = new Date(y, m + 1, 0).getDate();
    const tk = toDayKey(new Date()), ks: string[] = [];
    for (let i = 1; i <= last; i++) {
      const kk = toDayKey(new Date(y, m, i));
      if (kk > tk) break;
      ks.push(kk);
    }
    return ks;
  });

  /** The days that have something, newest first. */
  protected readonly days = computed(() =>
    this.keys()
      .map((k) => ({ k, name: formatDay(fromDayKey(k)), parts: gardenParts(this.jannah.dayTotals(k)) }))
      .filter((d) => d.parts.length)
      .reverse(),
  );
  protected readonly monthTotals = computed(() => this.jannah.sumTotals(this.keys()));

  /** Old jday: open that day in the "day" tab. */
  protected openDay(k: string): void {
    this.cal.day.set(fromDayKey(k));
    this.tabs.select('day');
    scrollTo(0, 0);
  }
}

/** "من الأول" tab: everything since the first recorded day (old vJannah when jVw==='a'). */
@Component({
  selector: 'section[appJannahAllCard]',
  imports: [LegendComponent],
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    <h2>جنتك لحد دلوقتي <small>{{ since() }}</small></h2>
    <p class="jsen">{{ empty() ? 'لسه ما سجّلتش حاجة.' : 'اللي كسبته لحد دلوقتي إن شاء الله:' }}</p>
    <app-jannah-legend [totals]="totals()" />
  `,
})
export class AllCardComponent {
  private readonly jannah = inject(JannahService);

  private readonly keys = computed(() => this.jannah.allDayKeys());
  protected readonly totals = computed(() => this.jannah.sumTotals(this.keys()));
  protected readonly since = computed(() => (this.keys().length ? 'من ' + formatDay(fromDayKey(this.keys()[0])) : ''));
  protected readonly empty = computed(() => !gardenParts(this.totals()).length);
}

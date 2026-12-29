import { Component, computed, inject } from '@angular/core';
import { PageTabsService } from '../../layout/page-tabs/page-tabs.service';
import { SettingsService } from '../../core/settings/settings.service';
import { CalendarService } from '../../core/state/calendar.service';
import { daysOfMonth, fromDayKey, isFuture, toDayKey } from '../../core/utils/date.utils';
import { MonthHeadComponent } from '../../shared/components/month-head/month-head.component';
import { PrayerHistoryService } from './data/prayer-history.service';
import { PrayerMonthService } from './data/prayer-month.service';
import { prayerInsights, qualityStats } from './domain/prayer-month.stats';
import { JumuahCardComponent } from './ui/jumuah-card.component';
import { JumuahMonthCardComponent } from './ui/month/jumuah-month-card.component';
import { NaflMonthCardComponent } from './ui/month/nafl-month-card.component';
import { PrayerGridCardComponent } from './ui/month/prayer-grid-card.component';
import { PrayerMonthSummaryCardComponent } from './ui/month/prayer-month-summary-card.component';
import { PrayerQualityCardComponent } from './ui/month/prayer-quality-card.component';
import { PrayerStreaksCardComponent } from './ui/month/prayer-streaks-card.component';
import { PrayerTimesCardComponent } from './ui/month/prayer-times-card.component';
import { PrayerYearCardComponent } from './ui/month/prayer-year-card.component';
import { QadaCardComponent } from './ui/month/qada-card.component';
import { SunnahGridCardComponent } from './ui/month/sunnah-grid-card.component';
import { SunnahMonthCardComponent } from './ui/month/sunnah-month-card.component';
import { PrayerDayCardComponent } from './ui/prayer-day-card.component';
import { FastingService, WhiteDaysCardComponent } from '../weight/weight.api';

/**
 * The prayer page (old: VT(vPrayer, k => wbCard(k) + pTodayCard(k) + jmCard(k))).
 * Top: the day's cards. Then the month: vPrayer cards followed by vPrayerExtra cards.
 */
@Component({
  selector: 'app-prayer-page',
  host: { style: 'display:contents' },
  imports: [
    MonthHeadComponent, PrayerDayCardComponent, JumuahCardComponent,
    PrayerMonthSummaryCardComponent, SunnahMonthCardComponent, NaflMonthCardComponent, SunnahGridCardComponent,
    PrayerGridCardComponent, PrayerTimesCardComponent, PrayerQualityCardComponent, PrayerStreaksCardComponent,
    QadaCardComponent, JumuahMonthCardComponent, PrayerYearCardComponent, WhiteDaysCardComponent,
  ],
  template: `
    @if (tabs.is('day')) {
      <div class="grid gtop">
        @if (whiteDays(); as info) {
          <section appWhiteDaysCard [info]="info"></section>
        }
        @if (prayerOn()) {
          <section appPrayerDayCard [dayKey]="dayKey()"></section>
        }
        @if (isFriday()) {
          <section appJumuahCard [dayKey]="dayKey()"></section>
        }
        <section appQadaCard></section>
      </div>
    } @else if (tabs.is('times')) {
      <div class="grid"><section appPrayerTimesCard></section></div>
    } @else {
      <div appMonthHead title="الصلاة في"></div>
      <div class="grid">
        @if (tabs.is('month')) {
          <section appPrayerMonthSummary></section>
          <section appPrayerGridCard></section>
          <section appSunnahMonthCard></section>
          <section appNaflMonthCard></section>
          <section appSunnahGridCard></section>
          @if (hasFriday()) {
            <section appJumuahMonthCard></section>
          }
        } @else {
          <section appPrayerStreaksCard></section>
          <section appPrayerQualityCard [stats]="quality()"></section>
          @if (insights().length) {
            <section class="card ins"><h2>ملاحظات</h2>
              @for (x of insights(); track $index) {
                <p [innerHTML]="x"></p>
              }
            </section>
          }
          <section appPrayerYearCard></section>
        }
      </div>
    }
  `,
})
export class PrayerPage {
  protected readonly tabs = inject(PageTabsService);
  private readonly cal = inject(CalendarService);
  private readonly fasting = inject(FastingService);
  /** Old wbCard(k): الأيام البيض, shown above the prayer card. */
  protected readonly whiteDays = computed(() => this.fasting.whiteDays(this.cal.dayKey()));
  private readonly settings = inject(SettingsService);
  private readonly month = inject(PrayerMonthService);
  private readonly history = inject(PrayerHistoryService);

  protected readonly dayKey = this.cal.dayKey;
  protected readonly prayerOn = computed(() => this.settings.isSectionOn('prayer'));
  protected readonly isFriday = computed(() => fromDayKey(this.dayKey()).getDay() === 5);

  /** Past recorded days of the month with their records (old: docs in vPrayerExtra). */
  private readonly docs = computed(() => this.month.recorded().map((d) => ({ d, x: this.month.doc(d) })));
  protected readonly quality = computed(() => qualityStats(this.docs(), this.settings.isMale()));
  protected readonly hasFriday = computed(() => this.month.recorded().some((d) => d.getDay() === 5));

  protected readonly insights = computed(() => {
    const m = this.cal.month(), first = this.history.firstDayKey();
    const prev = daysOfMonth(new Date(m.getFullYear(), m.getMonth() - 1, 1))
      .filter((d) => toDayKey(d) >= first && !isFuture(d))
      .map((d) => this.month.doc(d));
    return prayerInsights(this.docs(), this.quality(), this.settings.isMale(), prev);
  });
}

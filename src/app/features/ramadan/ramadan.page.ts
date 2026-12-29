import { Component, computed, inject } from '@angular/core';
import { CalendarService } from '../../core/state/calendar.service';
import { RamadanStore } from './data/ramadan.store';
import { ramadanDayNumber } from './domain/ramadan-calendar';
import { RamadanAdjustComponent } from './ui/adjust-box.component';
import { RamadanDayCardComponent } from './ui/day-card.component';
import { RamadanFastingCardComponent } from './ui/fasting-card.component';
import { RamadanFitrCardComponent } from './ui/fitr-card.component';
import { RamadanGoalsCardComponent } from './ui/goals-card.component';
import { RamadanHabitCardComponent } from './ui/habit-card.component';
import { RamadanKhairCardComponent } from './ui/khair-card.component';
import { RamadanKhatmaCardComponent } from './ui/khatma-card.component';
import { RamadanLastTenCardComponent } from './ui/last-ten-card.component';
import { RamadanPreCardComponent } from './ui/pre-card.component';
import { RamadanQadaCardComponent } from './ui/qada-card.component';
import { RamadanShawwalCardComponent } from './ui/shawwal-card.component';
import { RamadanSummaryCardComponent } from './ui/summary-card.component';
import { RamadanTaraweehCardComponent } from './ui/taraweeh-card.component';
import { RamadanTestCardComponent } from './ui/test-card.component';
import { RamadanTodayCardComponent } from './ui/today-card.component';

/**
 * The Ramadan page. Old: VT(vRamadan, k => rmActive() ? rmToday(k) : '')
 * Three layouts: before Ramadan, during it (or a Ramadan day picked), after it.
 */
@Component({
  selector: 'app-ramadan-page',
  host: { style: 'display:contents' },
  imports: [
    RamadanTodayCardComponent, RamadanPreCardComponent, RamadanGoalsCardComponent, RamadanTestCardComponent,
    RamadanAdjustComponent, RamadanDayCardComponent, RamadanFastingCardComponent, RamadanKhatmaCardComponent,
    RamadanTaraweehCardComponent, RamadanLastTenCardComponent, RamadanKhairCardComponent, RamadanFitrCardComponent,
    RamadanHabitCardComponent, RamadanSummaryCardComponent, RamadanShawwalCardComponent, RamadanQadaCardComponent,
  ],
  template: `
    @if (todayCard()) {
      <div class="grid gtop"><section appRamadanTodayCard [dayKey]="cal.dayKey()"></section></div>
    }
    @switch (layout()) {
      @case ('none') {
        <div class="mhead"><h2>رمضان</h2></div><p class="note">المتصفح ده مش بيدعم التقويم الهجري.</p>
      }
      @case ('pre') {
        <div class="mhead"><h2>رمضان</h2></div>
        <div class="grid">
          <section appRmPreCard></section>
          <section appRmGoalsCard></section>
          <section appRmTestCard></section>
        </div>
      }
      @case ('ram') {
        <div class="mhead"><h2>رمضان</h2></div>
        <div class="grid">
          <section appRmDayCard [dayKey]="shownDay()"></section>
          <section appRmFastingCard [dayKey]="shownDay()"></section>
          <section appRmKhatmaCard [dayKey]="shownDay()"></section>
          <section appRmTaraweehCard></section>
          <section appRmLastTenCard [dayKey]="shownDay()"></section>
          <section appRmKhairCard [dayKey]="shownDay()"></section>
          <section appRmFitrCard></section>
          @if (store.goals().hb) {
            <section appRmHabitCard [dayKey]="shownDay()"></section>
          }
          <section appRmGoalsCard></section>
          <section appRmSummaryCard></section>
          <section class="card" style="grid-column:1/-1"><details appRmAdjust></details></section>
          <section appRmTestCard></section>
        </div>
      }
      @case ('post') {
        <div class="mhead"><h2>بعد رمضان</h2></div>
        <div class="grid">
          <section appRmShawwalCard></section>
          <section appRmQadaCard></section>
          <section appRmFitrCard></section>
          <section appRmSummaryCard></section>
          <section class="card" style="grid-column:1/-1"><details appRmAdjust></details></section>
          <section appRmTestCard></section>
        </div>
      }
    }
  `,
})
export class RamadanPage {
  protected readonly cal = inject(CalendarService);
  protected readonly store = inject(RamadanStore);

  /** The VT() part: the today card on top while the section is active. */
  protected readonly todayCard = computed(() => this.store.active() && !!this.store.todayCardKind(this.cal.dayKey()));

  /** Which branch of the old vRamadan applies. */
  protected readonly layout = computed<'none' | 'pre' | 'ram' | 'post'>(() => {
    const R = this.store.info();
    if (!R) return 'none';
    if (R.phase === 'pre' || (R.phase === 'off' && !this.store.qada()!.left)) return 'pre';
    if (R.phase === 'ram' || ramadanDayNumber(R, this.cal.dayKey())) return 'ram';
    return 'post';
  });

  /** The Ramadan day the cards show: the picked day, else today, else the first day (kk). */
  protected readonly shownDay = computed(() => {
    const R = this.store.info()!, k = this.cal.dayKey();
    return ramadanDayNumber(R, k) ? k : R.dayN ? this.store.todayKey() : R.start;
  });
}

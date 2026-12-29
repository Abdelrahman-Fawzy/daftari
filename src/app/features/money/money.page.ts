import { Component, computed, inject } from '@angular/core';
import { PageTabsService } from '../../layout/page-tabs/page-tabs.service';
import { CalendarService } from '../../core/state/calendar.service';
import { toMonthKey } from '../../core/utils/date.utils';
import { MonthHeadComponent } from '../../shared/components/month-head/month-head.component';
import { BudgetCardComponent } from './ui/budget-card.component';
import { DailyChartComponent } from './ui/daily-chart.component';
import { DebtsCardComponent } from './ui/debts-card.component';
import { FixedItemsCardComponent } from './ui/fixed-items-card.component';
import { GameyatCardComponent } from './ui/gameyat-card.component';
import { MonthSummaryComponent } from './ui/month-summary.component';
import { SavingsCardComponent } from './ui/savings-card.component';
import { TransactionsCardComponent } from './ui/transactions-card.component';
import { ZakatCardComponent } from './ui/zakat-card.component';

/** الفلوس: the month's money page [vMoney]. No daily card on top (same as the old app). */
@Component({
  selector: 'app-money-page',
  host: { style: 'display:contents' },
  imports: [
    MonthHeadComponent, MonthSummaryComponent, DailyChartComponent, BudgetCardComponent,
    TransactionsCardComponent, FixedItemsCardComponent, SavingsCardComponent, DebtsCardComponent,
    GameyatCardComponent, ZakatCardComponent,
  ],
  template: `
    @if (!tabs.is('zakat')) {<div appMonthHead title=""></div>}
    @switch (tabs.current()) {
      @case ('budget') {
        <div class="grid">
          <section appMoneyFixed [monthKey]="monthKey()"></section>
          <section appMoneyBudget [monthKey]="monthKey()"></section>
        </div>
      }
      @case ('savings') {
        <div class="grid">
          <section appMoneySavings></section>
          <section appMoneyDebts></section>
          <section appMoneyGameyat [monthKey]="monthKey()"></section>
        </div>
      }
      @case ('zakat') {
        <div class="grid"><section appMoneyZakat></section></div>
      }
      @default {
        <section appMoneySummary [monthKey]="monthKey()"></section>
        <div class="grid" style="margin-top:14px">
          <section appMoneyTransactions [monthKey]="monthKey()" [dayKey]="cal.dayKey()"></section>
          <section appMoneyDailyChart [monthKey]="monthKey()"></section>
        </div>
      }
    }
  `,
})
export class MoneyPage {
  protected readonly tabs = inject(PageTabsService);
  protected readonly cal = inject(CalendarService);
  /** The month shown, "2026-12". */
  protected readonly monthKey = computed(() => toMonthKey(this.cal.month()));
}

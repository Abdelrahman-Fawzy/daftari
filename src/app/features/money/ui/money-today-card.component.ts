import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { arNum, percent } from '../../../core/utils/number.utils';
import { toDayKey, toMonthKey } from '../../../core/utils/date.utils';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { MoneyRepository } from '../data/money.repository';
import { pounds, sumWhere } from '../domain/money.rules';
import { TxFormComponent } from './tx-form.component';
import { TxRowComponent } from './tx-row.component';

/**
 * The day's money card on the home/today page [vMoneyToday]:
 * spent today vs. what can be spent per day, today's entries and a quick "سجّل".
 *   <section appMoneyTodayCard [dayKey]="cal.dayKey()"></section>
 */
@Component({
  selector: 'section[appMoneyTodayCard]',
  host: { class: 'card' },
  imports: [AddButtonComponent, RouterLink, SheetComponent, TxFormComponent, TxRowComponent],
  template: `
    <h2>الفلوس <small>{{ isToday() && limit() ? 'صرفت ' + ar(out()) + ' من ' + ar(limit()) + ' جنيه' : 'صرفت ' + eg(out()) }}</small><button appAdd="سجّل مصروف" (click)="adding.set(true)"></button></h2>
    @if (limit()) {
      <div class="bar" style="margin:-4px 0 10px"><span [style.width.%]="barPct()" [style.background]="out() > limit() ? '#c2412d' : null"></span></div>
    }
    @for (x of entries(); track x.k) { <div appTxRow [tx]="x"></div> }
    <app-sheet title="مصروف أو دخل" [(open)]="adding">
      <form appTxForm [dayKey]="dayKey()" [quick]="true" (saved)="adding.set(false)"></form>
    </app-sheet>
    @if (isToday() && !known()) {
      <p class="note">اكتب هتصرف كام في الشهر من <a routerLink="/money">تبويب الفلوس</a> عشان يحسبلك تقدر تصرف كام في اليوم.</p>
    }
  `,
})
export class MoneyTodayCardComponent {
  private readonly repo = inject(MoneyRepository);
  readonly dayKey = input.required<string>();

  protected readonly adding = signal(false);

  protected readonly entries = computed(() =>
    this.repo.transactions().filter((x) => x.date === this.dayKey()).sort((x, y) => (y.t || 0) - (x.t || 0)),
  );
  protected readonly out = computed(() => sumWhere(this.entries(), (x) => x.type === 'out' && !x.fix));
  protected readonly isToday = computed(() => this.dayKey() === toDayKey(new Date()));
  /** What can be spent per day this month, 0 when unknown. */
  protected readonly limit = computed(() => {
    if (!this.isToday()) return 0;
    const perDay = this.repo.plan(toMonthKey(new Date())).perDay;
    return perDay > 0 ? perDay : 0;
  });
  protected readonly known = computed(() => this.repo.plan(toMonthKey(new Date())).known);
  protected readonly barPct = computed(() => Math.min(100, percent(this.out(), this.limit())));

  protected readonly ar = arNum;
  protected readonly eg = pounds;
}

/**
 * What other features (home, stats) may use from the money section.
 *
 *   inject(MoneyRepository).txIn('2026-12-01', '2026-12-31')  // transactions in a range [txIn]
 *   summarize(transactions)                                    // {inc, out, sad, zak, sav, left} [mSum]
 *   inject(MoneyRepository).saved(goal)                        // saved for a goal [saved]
 *   EXPENSE_CATEGORIES                                         // the expense categories [XO]
 *   pounds(1234)                                               // "١٬٢٣٤ جنيه" [eg]
 *   <section appMoneyTodayCard [dayKey]="cal.dayKey()"></section>  // the day's money card [vMoneyToday]
 */
export { MoneyRepository } from './data/money.repository';
export { EXPENSE_CATEGORIES, INCOME_CATEGORIES, pounds, summarize } from './domain/money.rules';
export type { MoneySummary } from './domain/money.rules';
export type { SavingGoal, Transaction } from './domain/money.models';
export { MoneyTodayCardComponent } from './ui/money-today-card.component';
export { TxFormComponent } from './ui/tx-form.component';

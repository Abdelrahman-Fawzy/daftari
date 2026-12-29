/**
 * What other features (home, stats, prayer) may use from الوزن والصحة.
 *
 * Old name → new:
 *   wSet()        WeightRepository.isSet()
 *   wc()          WeightRepository.config()
 *   wdays()       WeightRepository.days()
 *   wVals()       WeightRepository.values()
 *   wCurKg()      WeightRepository.currentKg()
 *   stHealth(k)   WeightRepository.healthPercent(k)   (null outside the plan)
 *   wNow(c, k)    planPosition(c, k)
 *   wCups(c)      cupsPerDay(c)
 *   wBurn(d, kg)  walkBurn(d, kg)
 *   wd(date)      shortWeekday(date)
 *   r1 / f1       round1 / ar1
 *   vWeightToday  <section appWeightTodayCard [dayKey]="k"></section>
 *   wbCard(k)     @if (fasting.whiteDays(k); as info) { <section appWhiteDaysCard [info]="info"></section> }
 *                 (fasting = inject(FastingService))
 */
export { WeightRepository } from './data/weight.repository';
export { FastingService } from './data/fasting.service';
export type { WeightConfig, WeightDays } from './domain/weight-plan';
export { planPosition, cupsPerDay, walkBurn, shortWeekday, round1, ar1, healthPercent } from './domain/weight-plan';
export type { WhiteDaysInfo } from './domain/fasting';
export { WeightTodayCardComponent } from './ui/weight-today-card.component';
export { WhiteDaysCardComponent } from './ui/white-days-card.component';

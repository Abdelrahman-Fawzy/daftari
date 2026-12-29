/**
 * What other features may use from Ramadan.
 *
 *   RamadanStore.rd(k)            the "rd-" day record (fasting f, excuse ex, voluntary fast fs ...)  [old rd]
 *   RamadanStore.rdSet(k, fn)     change a copy of that record and save it                          [old rdSet]
 *   RamadanStore.dayNumber(k)     Ramadan day number of a day, 0 outside                            [old rmDN]
 *   RamadanStore.info()           this year's Ramadan (start, len, phase ...)                       [old rmInfo]
 *   RamadanStatusService.active() section active (Sha'ban/Ramadan/Shawwal or make-up fasts left)    [old rmActive]
 *   RamadanStatusService.pill()   header pill text
 *
 * Today card (old rmToday(k)) — show it only when there is one:
 *   @if (secOn && status.active() && store.todayCardKind(k)) {
 *     <section appRamadanTodayCard [dayKey]="k"></section>
 *   }
 */
export { RamadanStore } from './data/ramadan.store';
export type { RamadanTodayKind } from './data/ramadan.store';
export { RamadanStatusService } from './data/ramadan-status.service';
export { RamadanTodayCardComponent } from './ui/today-card.component';
export { hijriParts } from './domain/ramadan-calendar';
export type { RamadanDay, RamadanInfo } from './domain/ramadan.models';

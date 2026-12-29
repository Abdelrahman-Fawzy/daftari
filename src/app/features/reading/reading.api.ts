/**
 * What other features (home, stats) may use from the reading section.
 *
 *   const reading = inject(ReadingRepository);
 *   reading.config().daily      // pages per day target   (old RC().daily)
 *   reading.config().year       // books per year target  (old RC().year)
 *   reading.pagesOn('2026-12-17') // pages read that day  (old rDay(k))
 *   reading.hasBooks()          // any book added         (old hasB)
 *
 *   <section appReadingTodayCard [dayKey]="k"></section>   (old vReadingToday(k))
 */
export { ReadingRepository } from './data/reading.repository';
export type { Book, ReadingConfig } from './domain/reading.models';
export { ReadingTodayCardComponent } from './ui/reading-today-card.component';

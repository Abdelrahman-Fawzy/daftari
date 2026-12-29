/**
 * What other sections may use from the Quran section.
 *
 *   home:   @if (quranApi.isSetUp()) { <section appQuranTodayCard [dayKey]="k"></section> }   (old qrTodayCard(k))
 *   stats:  quranApi.dayScore(k)   (old qrScore, null = does not count)
 *           @if (quranApi.isSetUp()) { <section appQuranStatsCard [from]="f" [to]="t"></section> }   (old qrStatsCard)
 *   start card: quranApi.isSetUp() (old qcfg())
 *   jannah: quranApi.pagesRead(k)  (old jQPages)
 */
import { Injectable, computed, inject } from '@angular/core';
import { QuranService } from './data/quran.service';
import { divideKhatma } from './domain/mushaf';

export { QuranTodayCardComponent } from './ui/today/quran-today-card.component';
export { QuranStatsCardComponent } from './ui/cards/quran-stats-card.component';
/** Khatma helpers: split the mushaf over N days (old qrDiv) and where a khatma stands (old qrKState). */
export { divideKhatma, splitName } from './domain/mushaf';
export { khatmaState, type KhatmaState } from './domain/review-plan';
export type { QuranConfig, QuranDay } from './domain/quran.models';

@Injectable({ providedIn: 'root' })
export class QuranApi {
  private readonly quran = inject(QuranService);

  /** The Quran section is set up (old qcfg() !== null). */
  readonly isSetUp = computed(() => !!this.quran.config());

  /** The user's Quran choices, null before setup (old qcfg()). */
  readonly config = this.quran.config;

  /** The habit ticked when the tilawa wird is done ('' = none). */
  readonly tilawaHabitId = computed(() => this.quran.config()?.hab || '');

  /** The Quran part of the day's percentage, 0-100, or null when it does not count (old qrScore). */
  dayScore(dayKey: string): number | null {
    return this.quran.dayScore(dayKey);
  }

  /** About how many pages were read that day: reviewed + new + tilawa wirds (old jQPages). */
  pagesRead(dayKey: string): number {
    try {
      const q = this.quran.repo.day(dayKey), c = this.quran.config();
      let p = Object.keys(q.rv || {}).length + (q.nw || 0) / 15;
      if (c && q.td && q.td.length) {
        const D = divideKhatma(c.td, c.tm);
        q.td.forEach((i) => { const r = D[i]; if (r) p += r[1] - r[0] + 1; });
      }
      return Math.round(p);
    } catch {
      return 0;
    }
  }
}

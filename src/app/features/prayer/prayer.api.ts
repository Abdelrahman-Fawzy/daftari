/**
 * What other features (home, stats) may use from the prayer section.
 *
 *  - PrayerDayService.dayPercent(k): the prayer area of the day score (old stAreas(k).p),
 *    null on a woman's excused day.
 *  - PrayerHistoryService.rules() (old PSF), .streak(test) (old pStreak), .best(test) (old pBest).
 *      e.g. history.best(history.rules().all[0])  →  longest run of "الخمسة كاملين".
 *  - QadaService.info(): the missed prayers owed and left.
 *  - <section appPrayerDayCard [dayKey]="k"></section>   the day's prayer card (old pTodayCard)
 *  - <section appJumuahCard [dayKey]="k"></section>      Friday card (old jmCard), Fridays only
 */
export { PrayerDayService } from './data/prayer-day.service';
export { PrayerHistoryService } from './data/prayer-history.service';
export { PrayerDayCardComponent } from './ui/prayer-day-card.component';
export { JumuahCardComponent } from './ui/jumuah-card.component';
export { QadaService } from './data/qada.service';
export { PRAYERS, type PrayerDay, type PrayerId, type StreakId } from './domain/prayer.rules';

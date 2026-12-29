/**
 * What other sections may use from قيام الليل.
 *
 *  - Home:    <section appQiyamCard [dayKey]="k"></section>      (old: qlCard(k))
 *  - Stats:   inject(QiyamRepository).night(k) -> { p, a, lv, r, w } (old: qlGet)
 *  - Ramadan: QiyamRepository.night, daysBetween (old: qlDays), LEVELS (old: QLV),
 *             and to open a night (old rmqlgo): inject(QiyamUiState).night.set('t' | 'y')
 *             before navigating to /qiyam.
 */
export { QiyamCardComponent } from './ui/qiyam-card.component';
export { QiyamRepository } from './data/qiyam.repository';
export { QiyamUiState } from './data/qiyam-ui.state';
export { LEVELS, levelOf, daysBetween, ayatText } from './domain/qiyam';
export type { QiyamNight } from './domain/qiyam';

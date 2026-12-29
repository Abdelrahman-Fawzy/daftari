/**
 * What other features (home, stats, tasks) may use from goals.
 *
 * Old names → new:
 *   gOf → goalOf, gProg → goalProgress, gAvg → goalsAverage, gPk → periodKey (pure, from domain)
 *   goalsIn(p, pk) → GoalsRepository.goalsIn(p, pk)
 *   gWeekN() → GoalsRepository.weekCount()
 *   gBump(gid, d) → GoalsRepository.bump(gid, d)
 *   vGoalsToday() → <section appGoalsTodayCard></section>  (home showed it only when weekCount() > 0)
 */
export type { Goal, GoalPeriod } from './domain/goal.model';
export {
  AREAS,
  goalOf,
  goalProgress,
  goalsAverage,
  periodKey,
  goalOf as gOf,
  goalProgress as gProg,
  goalsAverage as gAvg,
  periodKey as gPk,
} from './domain/goal.model';
export { GoalsRepository } from './data/goals.repository';
export { GoalsTodayCardComponent } from './ui/goals-today-card.component';

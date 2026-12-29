/**
 * What other features (home, stats, quran...) may use from العادات.
 *
 * HabitsService (inject it) — old names → new:
 *   cfg().habits      → habits()            hById(id)        → byId(id)
 *   hS(h)             → start(h)            hVal(d, id)      → value(d, id)
 *   hDoneD(h, d, k)   → isDoneOnDay(h,d,k)  hDone(h, k)      → isDone(h, k)
 *   hSch(h, dt)       → isScheduled(h, dt)  hSetV(k, id, v)  → setValue(k, id, v)
 *   hStreakH(h)       → streak(h)           hBestH(h)        → best(h)
 *   streak(id)        → streakById(id)      best(id)         → bestById(id)
 *   stAreas(k).h      → dayPercent(k)  (done / due × 100, or null when nothing is due)
 *   done / due count  → dayCounts(k)   ({ done, total })
 *
 * HabitsTodayCardComponent — old vHabitsToday(k):
 *   <section appHabitsTodayCard [dayKey]="k"></section>
 *   (old callers showed it only when secOn('habits') && cfg().habits.length)
 */
export { HabitsService } from './data/habits.service';
export type { Habit, HabitDay } from './domain/habit.model';
export { HabitsTodayCardComponent } from './ui/habits-today-card.component';

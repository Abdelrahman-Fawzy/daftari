/**
 * What other features (home, stats) may use from the study section.
 *
 *   inject(StudyRepository)
 *     .config()          daily target etc. [SC()]  (daily = minutes per day)
 *     .minutesOn(k)      minutes studied on a day [sMinDay(k) / sBy()[k]]
 *     .minutesByDay()    { "2026-12-17": 90, ... } [sBy()]
 *     .plans()           [plans()]
 *     .sessions()        [sess()]
 *     .pomodoro()        the running timer or undefined [pomo()]
 *     .isEmpty(k)        nothing to show for that day [sEmpty(k)]
 *
 *   formatHours(min)     "ساعة و٣٠ دقيقة" / "٤٠ دقيقة" [fH]
 *
 *   <section appStudyTodayCard [dayKey]="k"></section>   the home card [vStudyToday(k)]
 */
export { StudyRepository } from './data/study.repository';
export { PomodoroService } from './data/pomodoro.service';
export { formatHours, minutesOnDay } from './domain/study.rules';
export { StudyTodayCardComponent } from './ui/study-today-card.component';
export type { StudyConfig, StudyPlan, StudySession, Pomodoro } from './domain/study.models';

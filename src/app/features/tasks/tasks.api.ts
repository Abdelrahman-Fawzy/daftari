/**
 * What other features (home, stats) may use from tasks.
 *
 *   tBy()            → TasksRepository.tasksByDay() — { dayKey: tasks with that date } (undated tasks left out)
 *                      or the pure groupByDate(list)
 *   list('t-')       → TasksRepository.all()
 *   vTasksToday(k)   → <section appTasksTodayCard></section>  (uses the shown day of CalendarService)
 */
export type { Task, SubTask } from './domain/task.model';
export { groupByDate } from './domain/task.model';
export { TasksRepository } from './data/tasks.repository';
export { TasksTodayCardComponent } from './ui/tasks-today-card.component';
export { TaskSheetComponent } from './ui/task-sheet.component';

import { Routes } from '@angular/router';

/**
 * One route per page, same names as the old app (#prayer, #habits ...).
 * Each page loads only when opened.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage) },
  { path: 'guide', loadComponent: () => import('./features/guide/guide.page').then((m) => m.GuidePage) },
  { path: 'ramadan', loadComponent: () => import('./features/ramadan/ramadan.page').then((m) => m.RamadanPage) },
  { path: 'qiyam', loadComponent: () => import('./features/qiyam/qiyam.page').then((m) => m.QiyamPage) },
  { path: 'jannah', loadComponent: () => import('./features/jannah/jannah.page').then((m) => m.JannahPage) },
  { path: 'prayer', loadComponent: () => import('./features/prayer/prayer.page').then((m) => m.PrayerPage) },
  { path: 'qada', loadComponent: () => import('./features/prayer/qada.page').then((m) => m.QadaPage) },
  { path: 'quran', loadComponent: () => import('./features/quran/quran.page').then((m) => m.QuranPage) },
  { path: 'habits', loadComponent: () => import('./features/habits/habits.page').then((m) => m.HabitsPage) },
  { path: 'weight', loadComponent: () => import('./features/weight/weight.page').then((m) => m.WeightPage) },
  { path: 'reading', loadComponent: () => import('./features/reading/reading.page').then((m) => m.ReadingPage) },
  { path: 'study', loadComponent: () => import('./features/study/study.page').then((m) => m.StudyPage) },
  { path: 'money', loadComponent: () => import('./features/money/money.page').then((m) => m.MoneyPage) },
  { path: 'tasks', loadComponent: () => import('./features/tasks/tasks.page').then((m) => m.TasksPage) },
  { path: 'goals', loadComponent: () => import('./features/goals/goals.page').then((m) => m.GoalsPage) },
  { path: 'stats', loadComponent: () => import('./features/stats/stats.page').then((m) => m.StatsPage) },
  { path: 'today', redirectTo: 'home' },
  { path: '**', redirectTo: 'home' },
];

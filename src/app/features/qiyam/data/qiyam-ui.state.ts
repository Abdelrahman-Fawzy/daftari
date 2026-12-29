import { Injectable, signal } from '@angular/core';

/**
 * UI choices that the old app kept in module variables, shared by the qiyam page
 * and the home card (and set from Ramadan when it opens a night).
 * Not saved: they reset when the app reloads, like before.
 */
@Injectable({ providedIn: 'root' })
export class QiyamUiState {
  /** Which night "today" means: 'y' last night, 't' tonight, null = by the clock. Old: qlSel */
  readonly night = signal<'y' | 't' | null>(null);
  /** Planner target verses, null = closed. Old: qlPN */
  readonly planTarget = signal<number | null>(null);
  /** Planner start surah index, -1 = automatic. Old: qlPS */
  readonly planStart = signal(-1);
}

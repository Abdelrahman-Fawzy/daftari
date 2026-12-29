import { Injectable, signal } from '@angular/core';
import { GoalPeriod } from '../domain/goal.model';

/**
 * Which period the goals page shows. Kept in a root service (like the old
 * module variables gP / gA) so it is remembered when leaving the page.
 */
@Injectable({ providedIn: 'root' })
export class GoalsViewState {
  /** Old: gP */
  readonly period = signal<GoalPeriod>('week');
  /** Any day inside the shown period. Old: gA */
  readonly anchor = signal(new Date());
}

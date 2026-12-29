import { Injectable, signal } from '@angular/core';
import { currentPlanWeek, planDayIndex } from '../domain/meal-plan';

/**
 * UI choices of the weight page that the old app kept in module variables,
 * so they stay the same when the user leaves the page and comes back.
 */
@Injectable({ providedIn: 'root' })
export class WeightViewState {
  /** Old wWW: week shown in "الأوزان كل أسبوع" (null = follow today). */
  readonly weightsWeek = signal<number | null>(null);
  /** Old wDW: week shown in "المتابعة اليومية" (null = follow today). */
  readonly trackingWeek = signal<number | null>(null);
  /** Old gw: week of the gym program (null = this week). */
  readonly gymWeek = signal<number | null>(null);
  /** Old pw / pi: meal plan week (0/1) and day (Saturday = 0). */
  readonly planWeek = signal(currentPlanWeek());
  readonly planDay = signal(planDayIndex(new Date()));
  /** Old wSwOpen: meal item whose swap panel is open. */
  readonly swapOpen = signal<string | null>(null);
  /** Old wKcOpen: calorie calculator open. */
  readonly calculatorOpen = signal(false);
  /** Old wAsk: "تمسح الأوزان؟" question showing. */
  readonly askReset = signal(false);
}

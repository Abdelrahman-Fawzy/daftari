import { Injectable, OnDestroy, computed, signal } from '@angular/core';
import { toDayKey } from '../../../core/utils/date.utils';

/**
 * "Now" for the home page. The home page always shows today (old vHome used new Date(),
 * not the selected day). Ticks every 30 s like the old [data-pnext] timer, so the next
 * prayer countdown, the greeting and the day itself stay fresh.
 * Provided by HomePage, so the timer stops when the page closes.
 */
@Injectable()
export class HomeClock implements OnDestroy {
  readonly now = signal(new Date());
  readonly todayKey = computed(() => toDayKey(this.now()));
  private readonly timer = setInterval(() => this.now.set(new Date()), 30000);

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }
}

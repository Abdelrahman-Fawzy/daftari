import { Component, computed, input } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';

/** Length of the circle (r = 42). */
const LENGTH = 2 * Math.PI * 42;

/** The day's score as a gold ring on green, or a sprout before anything is done: <div appScoreRing [score]="score()">. */
@Component({
  selector: 'div[appScoreRing]',
  host: { class: 'hring', '[class.none]': '!score()', role: 'img', '[attr.aria-label]': "'خلصت ' + text() + ' من يومك'" },
  template: `
    <svg viewBox="0 0 92 92" aria-hidden="true">
      <circle cx="46" cy="46" r="42" />
      @if (score()) {
        <circle cx="46" cy="46" r="42" [attr.stroke-dasharray]="length" [attr.stroke-dashoffset]="left()" />
      }
    </svg>
    @if (score()) {
      <b>{{ text() }}</b><small>من يومك</small>
    } @else {
      <i class="sprout"></i><small>ابدأ يومك</small>
    }
  `,
})
export class ScoreRingComponent {
  readonly score = input.required<number>();
  protected readonly length = LENGTH;
  protected readonly left = computed(() => LENGTH * (1 - Math.min(100, this.score()) / 100));
  protected readonly text = computed(() => arNum(this.score()) + '٪');
}

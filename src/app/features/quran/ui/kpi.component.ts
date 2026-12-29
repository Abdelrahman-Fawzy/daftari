import { Component, input } from '@angular/core';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/**
 * One number in a ".kpis" row (old qkp(title, value, unit, sub)).
 *   <div appQuranKpi label="محفوظ" [value]="..." unit=" صفحة" sub="..."></div>
 * late = the sub line is a warning (red).
 */
@Component({
  selector: 'div[appQuranKpi]',
  imports: [ZeroBadgeDirective],
  template: `<small>{{ label() }}</small><span class="big">{{ value() }}</span>{{ unit() }}@if (sub()) {<br><small>@if (late()) {<span class="late">{{ sub() }}</span>} @else {<ng-container>{{ sub() }}</ng-container>}</small>}`,
})
export class QuranKpiComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly unit = input('');
  readonly sub = input('');
  readonly late = input(false);
}

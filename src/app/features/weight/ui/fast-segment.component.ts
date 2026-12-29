import { Component, inject, input } from '@angular/core';
import { FastingService } from '../data/fasting.service';

/**
 * "هتصوم؟ هصوم | مش هصوم" (old wFastSeg).
 *   <div appFastSegment [dayKey]="k" [on]="fasting" label="هتصوم النهارده؟"></div>
 */
@Component({
  selector: 'div[appFastSegment]',
  host: { class: 'rmq wfq' },
  template: `
    <span>{{ label() }}</span>
    <div class="seg" role="group" [attr.aria-label]="label()">
      <button [class.on]="on()" [attr.aria-pressed]="on()" (click)="fasting.setFasting(dayKey(), true)">هصوم</button>
      <button [class.on]="!on()" [attr.aria-pressed]="!on()" (click)="fasting.setFasting(dayKey(), false)">مش هصوم</button>
    </div>
  `,
})
export class FastSegmentComponent {
  readonly dayKey = input.required<string>();
  readonly on = input.required<boolean>();
  readonly label = input.required<string>();
  protected readonly fasting = inject(FastingService);
}

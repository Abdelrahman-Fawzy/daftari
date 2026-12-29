import { Component, input } from '@angular/core';

/**
 * The "+" icon that sits in a card's title and opens its add popup:
 *   <h2>المهام <small>٣</small><button appAdd="مهمة جديدة" (click)="..."></button></h2>
 * The text is what a screen reader says and the tooltip shows.
 */
@Component({
  selector: 'button[appAdd]',
  host: { type: 'button', class: 'addi', '[attr.aria-label]': 'appAdd()', '[title]': 'appAdd()' },
  template: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>`,
})
export class AddButtonComponent {
  readonly appAdd = input.required<string>();
}

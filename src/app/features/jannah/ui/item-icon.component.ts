import { Component, computed, input } from '@angular/core';
import { ITEM_SHAPES } from '../domain/item-shapes';

/** Adds the shapes (#js-tree ...) to the page once. */
function addShapesOnce(): void {
  if (!document.getElementById('jannah-shapes')) document.body.insertAdjacentHTML('beforeend', ITEM_SHAPES);
}

/**
 * Small picture of a garden thing (old jIco):
 *   <svg appJannahIcon="tree"></svg>  →  <svg class="jli" ...><use href="#js-tree"/></svg>
 */
@Component({
  selector: 'svg[appJannahIcon]',
  template: '<svg:use [attr.href]="href()" />',
  host: {
    class: 'jli',
    viewBox: '0 0 40 40',
    'aria-hidden': 'true',
  },
})
export class ItemIconComponent {
  readonly appJannahIcon = input.required<string>();

  constructor() {
    addShapesOnce();
  }

  protected readonly href = computed(() => '#js-' + this.appJannahIcon());
}

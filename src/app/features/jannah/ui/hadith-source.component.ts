import { Component, computed, input } from '@angular/core';
import { JANNAH_SOURCES } from '../domain/jannah-sources';

/** True when a deed has a hadith to show. */
export const hasSource = (id: string) => !!JANNAH_SOURCES[id];

/**
 * "الحديث" folding box (old jSrc). Use only when hasSource(id):
 *   @if (hasSource(id)) { <details [appJannahSource]="id"></details> }
 */
@Component({
  selector: 'details[appJannahSource]',
  host: { class: 'jsrc' },
  template: `<summary>الحديث</summary><p>{{ source()[0] }}</p><small>{{ source()[1] }}</small>`,
})
export class HadithSourceComponent {
  readonly appJannahSource = input.required<string>();
  protected readonly source = computed(() => JANNAH_SOURCES[this.appJannahSource()] ?? ['', '']);
}

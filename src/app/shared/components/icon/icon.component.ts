import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ICONS } from './icons';

/**
 * The old app's ico(name): <svg class="ico">…</svg>.
 * Use it as an attribute on an svg so the DOM stays the same as before:
 *   <svg appIcon="prayer"></svg>
 */
@Component({
  selector: 'svg[appIcon]',
  template: '',
  host: {
    class: 'ico',
    viewBox: '0 0 24 24',
    'aria-hidden': 'true',
    '[innerHTML]': 'paths()',
  },
})
export class IconComponent {
  readonly appIcon = input.required<string>();
  private readonly sanitizer = inject(DomSanitizer);
  // Fixed strings written by us, safe to trust.
  protected readonly paths = computed(() => this.sanitizer.bypassSecurityTrustHtml(ICONS[this.appIcon()] ?? ''));
}

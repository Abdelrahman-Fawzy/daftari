import { Directive, ElementRef, OnDestroy, effect, inject } from '@angular/core';
import { SettingsService } from '../../core/settings/settings.service';
import { feminine, feminineKeepQuotes } from '../../core/text/feminine';

const ATTRIBUTES = ['placeholder', 'aria-label', 'title'];

/**
 * For female users, rewrites every text under this element to the feminine
 * form (the old app ran femT() on each render; here we watch the DOM).
 *
 * Text the USER typed (task titles, habit names, notes...) must not change:
 * put it inside an element with the `data-u` attribute:
 *   <span data-u>{{ task.title }}</span>
 */
@Directive({ selector: '[appFeminineText]' })
export class FeminineTextDirective implements OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly settings = inject(SettingsService);
  private observer?: MutationObserver;

  constructor() {
    effect(() => {
      this.observer?.disconnect();
      if (this.settings.isMale()) return;
      this.rewrite(this.host);
      this.observer = new MutationObserver((changes) => {
        for (const c of changes) {
          if (c.type === 'characterData') this.rewriteText(c.target as Text);
          else if (c.type === 'attributes') this.rewriteAttribute(c.target as Element, c.attributeName!);
          else c.addedNodes.forEach((n) => this.rewrite(n));
        }
      });
      this.observer.observe(this.host, {
        subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES,
      });
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  private rewrite(node: Node): void {
    if (node.nodeType === Node.TEXT_NODE) return this.rewriteText(node as Text);
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as Element;
    if (el.closest('[data-u]')) return;
    ATTRIBUTES.forEach((a) => this.rewriteAttribute(el, a));
    el.childNodes.forEach((c) => this.rewrite(c));
  }

  private rewriteText(t: Text): void {
    if (t.parentElement?.closest('[data-u],script,style,code')) return;
    const next = feminineKeepQuotes(t.data);
    if (next !== t.data) t.data = next;
  }

  private rewriteAttribute(el: Element, name: string): void {
    if (el.closest('[data-u]')) return;
    const v = el.getAttribute(name);
    if (v) {
      const next = feminine(v);
      if (next !== v) el.setAttribute(name, next);
    }
  }
}

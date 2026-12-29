import { Directive, ElementRef, OnDestroy, inject } from '@angular/core';

/**
 * The old app's tap feedback: a toggle button "pops" when pressed and the
 * phone gives a tiny buzz. Put it once on <main>.
 */
@Directive({ selector: '[appTapFeedback]' })
export class TapFeedbackDirective implements OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly onClick = (e: Event) => {
    const button = (e.target as Element).closest('button');
    if (!button || button.disabled || !button.hasAttribute('aria-pressed')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      const nav = navigator as Navigator & { userActivation?: { hasBeenActive: boolean } };
      if (navigator.vibrate && (!nav.userActivation || nav.userActivation.hasBeenActive)) navigator.vibrate(12);
    } catch { /* ignore */ }
    requestAnimationFrame(() => {
      button.classList.remove('pop');
      void button.offsetWidth;
      button.classList.add('pop');
    });
  };

  constructor() {
    this.host.addEventListener('click', this.onClick, true);
  }

  ngOnDestroy(): void {
    this.host.removeEventListener('click', this.onClick, true);
  }
}

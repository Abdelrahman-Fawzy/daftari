import { AfterViewChecked, Directive, ElementRef, inject } from '@angular/core';

/**
 * Every big number (class "big") that reads «صفر» gets the class "zero",
 * so theme.css draws it as a quiet badge with a sprout instead of a big number.
 */
@Directive({ selector: 'span.big' })
export class ZeroBadgeDirective implements AfterViewChecked {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  ngAfterViewChecked(): void {
    this.el.classList.toggle('zero', /^صفر٪?$/.test(this.el.textContent?.trim() ?? ''));
  }
}

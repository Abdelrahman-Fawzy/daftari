import { Directive, ElementRef, OnDestroy, inject } from '@angular/core';
import { formatMonth, formatTime, fromDayKey } from '../../core/utils/date.utils';
import { formatDuration } from '../../core/utils/number.utils';
import { PickerService, PickerType } from '../components/picker/picker.service';

const EMPTY_TEXT: Record<PickerType, string> = { date: 'اختار يوم', month: 'اختار شهر', time: 'اختار الساعة', duration: 'اختار الساعات والدقايق' };

/**
 * Turns every <input type="date | month | time"> into a button that shows the value in
 * Arabic ("١٧ ديسمبر ٢٠٢٦", "٢:٣٠ م") and opens the app's own picker.
 * <input type="number" data-duration> does the same for a length of time; its value is minutes ("٣ ساعات و١٥ دقيقة").
 * The input stays in the form, hidden: write and read it as usual ([value], (change), FormData).
 * Put it once on <main>; it handles the fields as they appear.
 */
@Directive({ selector: '[appPickerInputs]' })
export class PickerInputsDirective implements OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly picker = inject(PickerService);
  private readonly refresh = new WeakMap<HTMLInputElement, () => void>();
  private readonly observer = new MutationObserver((changes) => {
    for (const c of changes) if (c.type === 'attributes') this.refresh.get(c.target as HTMLInputElement)?.();
    if (changes.some((c) => c.type === 'childList')) this.scan();
  });
  private readonly onReset = () => setTimeout(() => this.host.querySelectorAll<HTMLInputElement>('.dwrap input').forEach((i) => this.refresh.get(i)?.()));

  constructor() {
    this.observer.observe(this.host, { childList: true, subtree: true, attributes: true, attributeFilter: ['value'] });
    this.host.addEventListener('reset', this.onReset);
    queueMicrotask(() => this.scan());
  }

  ngOnDestroy(): void {
    this.observer.disconnect();
    this.host.removeEventListener('reset', this.onReset);
  }

  private scan(): void {
    // Drop wrappers whose input was removed by Angular.
    this.host.querySelectorAll('.dwrap').forEach((w) => { if (!w.querySelector('input')) w.remove(); });
    this.host
      .querySelectorAll<HTMLInputElement>('input[type=date]:not([data-dw]),input[type=month]:not([data-dw]),input[type=time]:not([data-dw]),input[data-duration]:not([data-dw])')
      .forEach((input) => this.wrap(input));
  }

  private wrap(input: HTMLInputElement): void {
    input.dataset['dw'] = '1';
    const type = 'duration' in input.dataset ? 'duration' : (input.type as PickerType);
    const name = input.closest('label')?.querySelector('span')?.textContent?.trim() || input.getAttribute('aria-label') || '';

    const wrap = document.createElement('span');
    wrap.className = 'dwrap';
    const style = input.getAttribute('style');
    if (style) { wrap.setAttribute('style', style); input.removeAttribute('style'); }
    input.replaceWith(wrap);

    // The button comes first, so pressing the text of a <label> around it opens the picker too.
    const button = document.createElement('button'), text = document.createElement('span');
    button.type = 'button';
    button.className = 'dbtn ' + type;
    button.setAttribute('aria-haspopup', 'dialog');
    button.append(text);
    wrap.append(button, input);
    input.tabIndex = -1;
    input.setAttribute('aria-hidden', 'true');

    const update = () => {
      const v = input.value;
      text.textContent = !v ? EMPTY_TEXT[type] : type === 'time' ? formatTime(v) : type === 'duration' ? formatDuration(+v) : type === 'month' ? formatMonth(fromDayKey(v + '-01'))
        : fromDayKey(v).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
      button.setAttribute('aria-label', name ? `${name}: ${text.textContent}` : text.textContent!);
      wrap.classList.toggle('dnone', !v);
    };
    this.refresh.set(input, update);
    this.watchValue(input, update);
    input.addEventListener('change', update);
    update();

    button.addEventListener('click', () =>
      this.picker.request.set({
        type, title: name || EMPTY_TEXT[type], value: input.value, min: input.min, max: input.max, clearable: !input.required,
        pick: (v) => {
          if (v === input.value) return;
          input.value = v;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
        },
      }),
    );
  }

  /** Angular sets input.value from code, which fires no event: refresh the text then too. */
  private watchValue(input: HTMLInputElement, update: () => void): void {
    const native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!;
    Object.defineProperty(input, 'value', {
      configurable: true,
      get: () => native.get!.call(input),
      set: (v: string) => { native.set!.call(input, v); update(); },
    });
  }
}

import { Component, computed, input, linkedSignal, output, signal } from '@angular/core';
import { pad } from '../../../core/utils/date.utils';

interface Mark { value: number; label: string; x: number; y: number; }

/** 12 marks around the dial; the first one is at the top. */
export const marks = (value: (i: number) => number, label: (v: number) => string): Mark[] =>
  [...Array(12).keys()].map((i) => {
    const angle = (i * Math.PI) / 6;
    return { value: value(i), label: label(value(i)), x: 50 + 39 * Math.sin(angle), y: 50 - 39 * Math.cos(angle) };
  });
export const ar = (n: number, digits = 1) => n.toLocaleString('ar-EG', { minimumIntegerDigits: digits });

/** A clock face: pick the hour, then the minutes, then ص or م. */
@Component({
  selector: 'app-clock-picker',
  host: { style: 'display:contents' },
  template: `
    <div class="ckt">
      <div class="ckd" dir="ltr">
        <button type="button" [class.on]="part() === 'h'" [attr.aria-label]="'الساعة ' + hourText()" (click)="part.set('h')">{{ hourText() }}</button><b>:</b><button type="button" [class.on]="part() === 'm'" [attr.aria-label]="'الدقيقة ' + minuteText()" (click)="part.set('m')">{{ minuteText() }}</button>
      </div>
      <div class="seg ckap"><button type="button" [class.on]="!pm()" [attr.aria-pressed]="!pm()" (click)="pm.set(false)">ص</button><button type="button" [class.on]="pm()" [attr.aria-pressed]="pm()" (click)="pm.set(true)">م</button></div>
    </div>
    <div class="ckf" dir="ltr">
      <i class="ckh" [style.transform]="'rotate(' + angle() + 'deg)'"></i>
      @for (m of dial(); track m.value) {
        <button type="button" [class.on]="m.value === current()" [style.left.%]="m.x" [style.top.%]="m.y" (click)="choose(m.value)">{{ m.label }}</button>
      }
    </div>
    @if (part() === 'm') {
      <div class="ckm"><button type="button" class="chip" aria-label="دقيقة أقل" (click)="shiftMinute(-1)">−</button><span>دقيقة بدقيقة</span><button type="button" class="chip" aria-label="دقيقة أكتر" (click)="shiftMinute(1)">+</button></div>
    }
    <button type="button" class="btn" (click)="picked.emit(result())">تمام</button>
  `,
})
export class ClockPickerComponent {
  /** "14:30" or '' (then the next full hour is suggested). */
  readonly value = input('');
  readonly picked = output<string>();

  private readonly start = computed(() => {
    const [h, m] = this.value() ? this.value().split(':').map(Number) : [(new Date().getHours() + 1) % 24, 0];
    return { h, m };
  });
  protected readonly part = signal<'h' | 'm'>('h');
  /** 1..12 */
  private readonly hour = linkedSignal(() => this.start().h % 12 || 12);
  private readonly minute = linkedSignal(() => this.start().m);
  protected readonly pm = linkedSignal(() => this.start().h >= 12);

  private readonly hours = marks((i) => i || 12, (v) => ar(v));
  private readonly minutes = marks((i) => i * 5, (v) => ar(v, 2));
  protected readonly dial = computed(() => (this.part() === 'h' ? this.hours : this.minutes));
  protected readonly current = computed(() => (this.part() === 'h' ? this.hour() : this.minute()));
  protected readonly angle = computed(() => (this.part() === 'h' ? (this.hour() % 12) * 30 : this.minute() * 6));

  protected readonly hourText = computed(() => ar(this.hour()));
  protected readonly minuteText = computed(() => ar(this.minute(), 2));
  protected readonly result = computed(() => `${pad((this.hour() % 12) + (this.pm() ? 12 : 0))}:${pad(this.minute())}`);

  protected choose(v: number): void {
    if (this.part() === 'h') { this.hour.set(v); this.part.set('m'); }
    else this.minute.set(v);
  }

  protected shiftMinute(n: 1 | -1): void {
    this.minute.update((m) => (m + n + 60) % 60);
  }
}

import { Component, computed, input, linkedSignal, output, signal } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { ar, marks } from './clock-picker.component';

/** How long, not what time: the same clock face as the time picker, but the hours start at zero and can pass 12. */
@Component({
  selector: 'app-duration-picker',
  host: { style: 'display:contents' },
  template: `
    <div class="ckt">
      <div class="ckd ckdu" dir="ltr">
        <span><button type="button" [class.on]="part() === 'h'" [class.zero]="!hour()" [attr.aria-label]="'الساعات ' + hourText()" (click)="part.set('h')">{{ hourText() }}</button><small>ساعة</small></span><b>:</b><span><button type="button" [class.on]="part() === 'm'" [attr.aria-label]="'الدقايق ' + minuteText()" (click)="part.set('m')">{{ minuteText() }}</button><small>دقيقة</small></span>
      </div>
    </div>
    <div class="ckf" dir="ltr">
      @if (part() === 'm' || hour() < 12) {<i class="ckh" [style.transform]="'rotate(' + angle() + 'deg)'"></i>}
      @for (m of dial(); track m.value) {
        <button type="button" [class.on]="m.value === current()" [style.left.%]="m.x" [style.top.%]="m.y" (click)="choose(m.value)">{{ m.label }}</button>
      }
    </div>
    @if (part() === 'm') {
      <div class="ckm"><button type="button" class="chip" aria-label="دقيقة أقل" (click)="shiftMinute(-1)">−</button><span>دقيقة بدقيقة</span><button type="button" class="chip" aria-label="دقيقة أكتر" (click)="shiftMinute(1)">+</button></div>
    } @else {
      <div class="ckm">
        @if (long()) {<button type="button" class="chip" aria-label="١٠ ساعات أقل" (click)="shiftHour(-10)">−١٠</button>}
        <button type="button" class="chip" aria-label="ساعة أقل" (click)="shiftHour(-1)">−</button><span>{{ long() ? 'ساعات' : 'ساعة بساعة' }}</span><button type="button" class="chip" aria-label="ساعة أكتر" (click)="shiftHour(1)">+</button>
        @if (long()) {<button type="button" class="chip" aria-label="١٠ ساعات أكتر" (click)="shiftHour(10)">+١٠</button>}
      </div>
    }
    <button type="button" class="btn" [disabled]="!total()" (click)="picked.emit('' + total())">تمام</button>
  `,
})
export class DurationPickerComponent {
  /** Minutes as text ("90"), or '' (then one hour is suggested). */
  readonly value = input('');
  /** The most minutes allowed, as text; '' means a day. */
  readonly max = input('');
  readonly picked = output<string>();

  private readonly limit = computed(() => +this.max() || 1440);
  /** More than a day: hours also move ten at a time. */
  protected readonly long = computed(() => this.limit() > 1440);
  protected readonly total = linkedSignal(() => Math.round(+this.value()) || 60);
  protected readonly part = signal<'h' | 'm'>('h');
  protected readonly hour = computed(() => Math.floor(this.total() / 60));
  private readonly minute = computed(() => this.total() % 60);

  private readonly hours = marks((i) => i, arNum);
  private readonly minutes = marks((i) => i * 5, (v) => ar(v, 2));
  protected readonly dial = computed(() => (this.part() === 'h' ? this.hours : this.minutes));
  protected readonly current = computed(() => (this.part() === 'h' ? this.hour() : this.minute()));
  protected readonly angle = computed(() => (this.part() === 'h' ? this.hour() * 30 : this.minute() * 6));
  protected readonly hourText = computed(() => arNum(this.hour()));
  protected readonly minuteText = computed(() => ar(this.minute(), 2));

  protected choose(v: number): void {
    if (this.part() === 'h') { this.set(v, this.minute()); this.part.set('m'); }
    else this.set(this.hour(), v);
  }

  protected shiftHour(n: number): void {
    this.set(Math.max(0, this.hour() + n), this.minute());
  }

  protected shiftMinute(n: 1 | -1): void {
    this.set(this.hour(), (this.minute() + n + 60) % 60);
  }

  private set(hours: number, minutes: number): void {
    this.total.set(Math.min(this.limit(), hours * 60 + minutes));
  }
}

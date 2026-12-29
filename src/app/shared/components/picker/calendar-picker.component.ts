import { Component, computed, input, linkedSignal, output } from '@angular/core';
import {
  WEEKDAY_ORDER, addDays, daysOfMonth, formatFullDay, formatHijri, formatMonth, fromDayKey, toDayKey, toMonthKey, todayKey,
} from '../../../core/utils/date.utils';

const YEARS_SHOWN = 12;
const plainYear = (y: number) => y.toLocaleString('ar-EG', { useGrouping: false });

/** Days of a month; the title goes up to the months, then to the years. */
@Component({
  selector: 'app-calendar-picker',
  host: { style: 'display:contents' },
  template: `
    <div class="dph">
      <button type="button" class="dpn" aria-label="اللي قبله" (click)="move(-1)">›</button>
      <button type="button" class="dpt" [disabled]="view() === 'years'" (click)="view.set(view() === 'days' ? 'months' : 'years')">{{ title() }}@if (view() !== 'years') {<i aria-hidden="true">▾</i>}</button>
      <button type="button" class="dpn" aria-label="اللي بعده" (click)="move(1)">‹</button>
    </div>
    @switch (view()) {
      @case ('days') {
        <div class="dpg dpw" aria-hidden="true">@for (n of weekdays; track n) {<span>{{ n }}</span>}</div>
        <div class="dpg">
          @for (b of blanks(); track b) {<span></span>}
          @for (d of days(); track d.key) {
            <button type="button" [class.on]="d.key === value()" [class.tod]="d.key === today" [disabled]="d.off" [attr.aria-label]="d.label" [attr.aria-pressed]="d.key === value()" (click)="picked.emit(d.key)">{{ d.n }}</button>
          }
        </div>
        <p class="dphj">{{ hijri() }}</p>
        <div class="chips dpq">
          @for (q of quick(); track q.key) {<button type="button" class="chip" (click)="picked.emit(q.key)">{{ q.name }}</button>}
        </div>
      }
      @case ('months') {
        <div class="dpg dpm">
          @for (m of months(); track m.key) {
            <button type="button" [class.on]="m.key === value().slice(0, 7)" [class.tod]="m.key === today.slice(0, 7)" [disabled]="m.off" (click)="openMonth(m.key)">{{ m.name }}</button>
          }
        </div>
      }
      @default {
        <div class="dpg dpm">
          @for (y of years(); track y.n) {
            <button type="button" [class.on]="y.n === shown().getFullYear()" [disabled]="y.off" (click)="openYear(y.n)">{{ y.name }}</button>
          }
        </div>
      }
    }
  `,
})
export class CalendarPickerComponent {
  /** "2026-12-17", "2026-12" or '' */
  readonly value = input('');
  readonly monthsOnly = input(false);
  readonly min = input('');
  readonly max = input('');
  readonly picked = output<string>();

  protected readonly today = todayKey();
  protected readonly weekdays = WEEKDAY_ORDER.map((d) => ['حد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة', 'سبت'][d]);
  protected readonly view = linkedSignal<'days' | 'months' | 'years'>(() => (this.monthsOnly() ? 'months' : 'days'));

  /** First day of the month shown. */
  protected readonly shown = linkedSignal(() => {
    const start = this.value() || (this.max() && this.max() < this.today ? this.max() : this.today);
    return fromDayKey(start.slice(0, 7) + '-01');
  });
  private readonly firstYear = linkedSignal(() => this.shown().getFullYear() - 8);

  protected readonly title = computed(() => {
    if (this.view() === 'days') return formatMonth(this.shown());
    if (this.view() === 'months') return plainYear(this.shown().getFullYear());
    return `${plainYear(this.firstYear())} - ${plainYear(this.firstYear() + YEARS_SHOWN - 1)}`;
  });

  /** Outside min..max; works for days, months and years because keys sort as text. */
  private off(key: string): boolean {
    const n = key.length;
    return (!!this.min() && key < this.min().slice(0, n)) || (!!this.max() && key > this.max().slice(0, n));
  }

  protected readonly blanks = computed(() => [...Array(WEEKDAY_ORDER.indexOf(this.shown().getDay())).keys()]);
  protected readonly days = computed(() =>
    daysOfMonth(this.shown()).map((d) => {
      const key = toDayKey(d);
      return { key, n: d.getDate().toLocaleString('ar-EG'), label: formatFullDay(d), off: this.off(key) };
    }),
  );
  protected readonly months = computed(() =>
    [...Array(12).keys()].map((m) => {
      const d = new Date(this.shown().getFullYear(), m, 1), key = toMonthKey(d);
      return { key, name: d.toLocaleDateString('ar-EG', { month: 'long' }), off: this.off(key) };
    }),
  );
  protected readonly years = computed(() =>
    [...Array(YEARS_SHOWN).keys()].map((i) => {
      const n = this.firstYear() + i;
      return { n, name: plainYear(n), off: this.off(String(n)) };
    }),
  );

  /** The chosen day in Hijri, or the Hijri months of the month shown. */
  protected readonly hijri = computed(() => {
    const v = this.value(), a = this.shown();
    if (v && v.startsWith(toMonthKey(a))) return formatHijri(fromDayKey(v));
    const name = (d: Date) => formatHijri(d).split(' ').slice(1).join(' ');
    const from = name(a), to = name(new Date(a.getFullYear(), a.getMonth() + 1, 0));
    return from === to ? from : `${from} - ${to}`;
  });

  protected readonly quick = computed(() => {
    const t = fromDayKey(this.today);
    return [
      { name: 'امبارح', key: toDayKey(addDays(t, -1)) },
      { name: 'النهارده', key: this.today },
      { name: 'بكره', key: toDayKey(addDays(t, 1)) },
      { name: 'بعد أسبوع', key: toDayKey(addDays(t, 7)) },
    ].filter((q) => !this.off(q.key));
  });

  protected move(n: 1 | -1): void {
    const d = this.shown();
    if (this.view() === 'days') this.shown.set(new Date(d.getFullYear(), d.getMonth() + n, 1));
    else if (this.view() === 'months') this.shown.set(new Date(d.getFullYear() + n, d.getMonth(), 1));
    else this.firstYear.update((y) => y + n * YEARS_SHOWN);
  }

  protected openMonth(key: string): void {
    if (this.monthsOnly()) { this.picked.emit(key); return; }
    this.shown.set(fromDayKey(key + '-01'));
    this.view.set('days');
  }

  protected openYear(y: number): void {
    this.shown.set(new Date(y, this.shown().getMonth(), 1));
    this.view.set('months');
  }
}

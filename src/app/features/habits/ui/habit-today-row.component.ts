import { Component, computed, inject, input } from '@angular/core';
import { fromDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { HabitsService } from '../data/habits.service';
import { HABIT_BIG, HABIT_CATEGORY_STYLE, Habit } from '../domain/habit.model';
import * as R from '../domain/habit-rules';

/**
 * One habit card on today's habits card: icon, name, streak line, the round button
 * and the week strip. Old: hTodayRow(h, k, d) + hWeekStrip(h, k)
 */
@Component({
  selector: 'div[appHabitTodayRow]',
  imports: [IconComponent],
  host: { class: 'hcd', '[class.risk]': 'risk()', '[style.--hc]': 'style()[0]' },
  template: `
    <div class="hct">
      <span class="hci"><svg [appIcon]="style()[1]"></svg></span>
      <span class="hcn"><b data-u>{{ habit().name }}</b>@if (meta() || risk()) {<small>{{ meta() }}{{ risk() && meta() ? ' · ' : '' }}@if (risk()) {<span class="late">بقالك يومين ما عملتهاش</span>}</small>}@switch (kind()) {
          @case ('quit') {<span class="hcx"><button class="hmini" [class.on]="v() === 1" (click)="tap()" [attr.aria-pressed]="v() === 1">{{ v() === 1 ? 'وقعت النهارده' : 'وقعت؟' }}</button></span>}
          @case ('big') {<span class="hcx"><input class="hmin" type="number" inputmode="numeric" min="0" max="1000000" [value]="v() || ''" (change)="setValue($event)" placeholder="عملت كام؟" [attr.aria-label]="'عملت كام' + unit()"></span>}
          @case ('count') {@if (v()) {<span class="hcx"><button class="hmini" (click)="tap(-1)" aria-label="قلّل واحد">− واحد</button></span>}}
        }</span>
      @switch (kind()) {
        @case ('quit') {
          <button class="hcb" [class.x]="v() === 1" [class.on]="v() === 2" (click)="tap('ok')" [attr.aria-label]="'بعدت عن ' + habit().name + ' النهارده'" [attr.aria-pressed]="v() === 2">{{ v() === 1 ? '✕' : '✓' }}</button>
        }
        @case ('one') {
          <button class="hcb" [class.on]="done()" (click)="tap()" [attr.aria-label]="habit().name" [attr.aria-pressed]="done()">✓</button>
        }
        @case ('big') {
          <button class="hcb" [class.on]="done()" (click)="habits.toggleFull(dayKey(), habit().id)" [attr.aria-pressed]="done()" [attr.aria-label]="'خلصت ' + habit().name">✓</button>
        }
        @case ('count') {
          <button class="hcb cnt" [class.on]="done()" (click)="tap(1)" [attr.aria-label]="'زوّد واحد في ' + habit().name">@if (done()) {✓} @else {<small>{{ ar(v()) }}/{{ ar(n()) }}</small>}</button>
        }
      }
    </div>
    <div class="hwk" aria-hidden="true">
      @for (d of week(); track $index) {<span [class]="d.cls"><i></i><small>{{ d.name }}</small></span>}
    </div>
  `,
})
export class HabitTodayRowComponent {
  readonly habit = input.required<Habit>();
  readonly dayKey = input.required<string>();

  protected readonly habits = inject(HabitsService);
  protected readonly ar = arNum;

  private readonly day = computed(() => this.habits.data().day(this.dayKey()));
  protected readonly v = computed(() => R.habitValue(this.day(), this.habit().id));
  protected readonly n = computed(() => R.target(this.habit()));
  protected readonly done = computed(() => this.habits.isDoneOnDay(this.habit(), this.day(), this.dayKey()));
  protected readonly risk = computed(() => R.isAtRisk(this.habit(), this.habits.data()));
  protected readonly style = computed(() => HABIT_CATEGORY_STYLE[this.habit().cat || ''] || HABIT_CATEGORY_STYLE['أخرى']);
  protected readonly unit = computed(() => (this.habit().unit ? ' ' + this.habit().unit : ''));
  protected readonly week = computed(() => R.weekStrip(this.habit(), this.dayKey(), this.habits.data()));

  /** Which buttons the card shows. */
  protected readonly kind = computed(() => {
    const h = this.habit();
    if (h.type === 'quit') return 'quit';
    if (this.n() === 1) return 'one';
    return this.n() > HABIT_BIG ? 'big' : 'count';
  });

  /** "٥ يوم ورا بعض · ٢ من ٣ الأسبوع ده · ٤ من ٨ كوباية" (the risk note is added in the template). */
  protected readonly meta = computed(() => {
    const h = this.habit(), s = this.habits.streak(h), n = this.n(), v = this.v();
    return [
      h.type === 'quit' ? (s ? `بعيد عنها ${arNum(s)} يوم` : '') : s ? `${arNum(s)} ${R.streakUnit(h)} ورا بعض` : '',
      h.per ? `${arNum(R.weekCount(h, fromDayKey(this.dayKey()), this.habits.data()))} من ${arNum(h.per)} الأسبوع ده` : '',
      n > 1 && h.type !== 'quit' ? `${arNum(v)} من ${arNum(n)}${this.unit()}` : '',
    ]
      .filter(Boolean)
      .join(' · ');
  });

  protected tap(dir?: R.TapDirection): void {
    this.habits.tap(this.dayKey(), this.habit().id, dir);
  }

  protected setValue(e: Event): void {
    this.habits.setValue(this.dayKey(), this.habit().id, (e.target as HTMLInputElement).value);
  }
}

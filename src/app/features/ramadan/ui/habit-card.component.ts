import { Component, computed, inject, input } from '@angular/core';
import { RamadanStore } from '../data/ramadan.store';
import { habitStreak } from '../domain/ramadan-progress';
import { RAMADAN_WORDS, countText } from '../domain/ramadan-text';

/** The habit to quit in Ramadan (shown when the goal is set). Old: rmHabitCard */
@Component({
  selector: 'section[appRmHabitCard]',
  host: { class: 'card' },
  template: `
    <h2><span data-u>{{ store.goals().hb }}</span> <small>عايز تبطلها</small></h2>
    <p class="rmbig">{{ streak().cur ? 'بقالك ' + count(streak().cur, words.day) + ' من غيرها' : 'ابدأ من النهارده' }}</p>
    <p class="note">أطول فترة: {{ count(streak().best, words.day) }}</p>
    <button class="jb qlw" [class.on]="slipped()" [attr.aria-pressed]="slipped()" (click)="store.toggleFlag(dayKey(), 'sl')">{{ slipped() ? 'رجعتلها اليوم ده (دوس تشيلها)' : 'رجعتلها اليوم ده؟' }}</button>
    <p class="note">لو رجعتلها مرة، مش مشكلة. العدّاد يبدأ من جديد، وكمّل.</p>
  `,
})
export class RamadanHabitCardComponent {
  readonly dayKey = input.required<string>();
  protected readonly store = inject(RamadanStore);
  protected readonly words = RAMADAN_WORDS;
  protected readonly count = countText;
  protected readonly streak = computed(() => habitStreak(this.store.info()!, this.store.reader, this.store.todayKey()));
  protected readonly slipped = computed(() => !!this.store.rd(this.dayKey()).sl);
}

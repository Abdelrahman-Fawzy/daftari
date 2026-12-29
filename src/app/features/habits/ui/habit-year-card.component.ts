import { Component, computed, inject, signal } from '@angular/core';
import { addDays, formatDay, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { HabitsService } from '../data/habits.service';
import * as R from '../domain/habit-rules';

/**
 * "سنة كاملة": pick a habit and see its year heat map, best/worst weekday,
 * and the day notes of the last two weeks. Old: third card of vHabits() + hHeat + hWeekdays + "hsel".
 * Shown only when there is at least one habit.
 */
@Component({
  selector: 'section[appHabitYearCard]',
  host: { class: 'card', style: 'margin-top:18px' },
  template: `
    @if (sel(); as s) {
      <h2>سنة كاملة</h2>
      <div class="chips" style="margin-bottom:10px">
        @for (h of habits.habits(); track h.id) {<button class="chip" [class.on]="h.id === s.id" (click)="selectedId.set(h.id)" data-u>{{ h.name }}</button>}
      </div>
      <div class="hm" role="img" [attr.aria-label]="'سنة «' + s.name + '»'">@for (c of heat(); track $index) {<i [class]="c.cls" [title]="c.title"></i>}</div>
      <p class="note">كل مربع يوم. الغامق عملتها، الفاتح عملت جزء منها، و{{ s.type === 'quit' ? 'الأحمر يوم وقعت فيه' : 'الرمادي يوم كانت عليك وما عملتهاش' }}.</p>
      @if (insight(); as w) {
        @if (w.quit) {
          <p>بتبقى بعيد عنها أكتر يوم <b>{{ w.best }}</b> ({{ ar(w.bestPercent) }}٪)، وبتقع أكتر يوم <b>{{ w.worst }}</b>.</p>
        } @else {
          <p>بتعملها أكتر يوم <b>{{ w.best }}</b> ({{ ar(w.bestPercent) }}٪)، وبتفوتها أكتر يوم <b>{{ w.worst }}</b> ({{ ar(w.worstPercent) }}٪).</p>
        }
      }
      @if (notes().length) {
        <h3 class="msh">ملاحظاتك آخر أسبوعين</h3>
        @for (n of notes(); track n.k) {<div class="row"><span class="t" data-u>{{ n.text }}<small>{{ n.date }}</small></span></div>}
      }
    }
  `,
})
export class HabitYearCardComponent {
  protected readonly habits = inject(HabitsService);
  protected readonly ar = arNum;

  /** Old: hSel */
  protected readonly selectedId = signal<string | null>(null);
  protected readonly sel = computed(() => this.habits.byId(this.selectedId()) || this.habits.habits()[0]);

  protected readonly heat = computed(() => R.yearHeat(this.sel()!, this.habits.data()));
  protected readonly insight = computed(() => R.weekdayInsight(this.sel()!, this.habits.data()));

  /** Day notes (from today's habits card) of the last 14 days. */
  protected readonly notes = computed(() => {
    const out: Array<{ k: string; text: string; date: string }> = [];
    const x = this.habits.data();
    for (let i = 0; i < 14; i++) {
      const k = toDayKey(addDays(new Date(), -i)), text = x.day(k).note;
      if (text) out.push({ k, text, date: formatDay(fromDayKey(k)) });
    }
    return out;
  });
}

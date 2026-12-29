import { Component, computed, inject } from '@angular/core';
import { HabitsService } from '../data/habits.service';
import { HABIT_SUGGESTIONS } from '../domain/habit.model';

/** "عادات مقترحة": tap a chip to add it. Old: last card of vHabits() + data-a="sug". */
@Component({
  selector: 'section[appHabitSuggestionsCard]',
  host: { class: 'card', style: 'margin-top:18px' },
  template: `
    <h2>عادات مقترحة <small>دوس على أي واحدة تضيفها</small></h2>
    <p class="note" style="margin:-4px 0 6px">نصيحة: ابدأ بـ ٣ لـ ٥ عادات بس، ولما يثبتوا معاك ضيف غيرهم. القليل اللي بيستمر أحسن من الكتير اللي بيقف.</p>
    @for (g of groups; track g[0]) {
      <div class="sg"><h3>{{ g[0] }}</h3><div class="chips">
        @for (n of g[1]; track n) {
          <button class="chip" [class.on]="has(n)" (click)="habits.addSuggestion(n)" [disabled]="has(n)" [attr.aria-pressed]="has(n) ? 'true' : null">{{ has(n) ? '✓ ' : '+ ' }}{{ n }}</button>
        }
      </div></div>
    }
  `,
})
export class HabitSuggestionsCardComponent {
  protected readonly habits = inject(HabitsService);
  protected readonly groups = HABIT_SUGGESTIONS;

  private readonly names = computed(() => new Set(this.habits.habits().map((h) => h.name)));
  protected has(name: string): boolean {
    return this.names().has(name);
  }
}

import { Component, computed, inject } from '@angular/core';
import { todayKey, toDayKey, weekRange } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { TasksRepository } from '../data/tasks.repository';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** Top card: open / late / done this week / postponements. Old: first card of vTasks */
@Component({
  selector: 'section[appTasksKpis]',
  host: { class: 'card' },
  imports: [ZeroBadgeDirective],
  template: `
    <div class="kpis">
      <div><small>لسه</small><span class="big">{{ ar(open().length) }}</span>@if (topCategory(); as c) {<br><small>أكتر تصنيف: {{ c[0] }} ({{ ar(c[1]) }})</small>}</div>
      <div><small>فات ميعادها</small><span class="big" [style.color]="late() ? 'var(--red)' : null">{{ ar(late()) }}</span></div>
      <div><small>خلصت الأسبوع ده</small><span class="big">{{ ar(doneThisWeek()) }}</span></div>
      <div><small>مرات التأجيل</small><span class="big">{{ ar(postponed()) }}</span><br><small>في المهام اللي لسه</small></div>
    </div>
  `,
})
export class TasksKpisComponent {
  private readonly repo = inject(TasksRepository);
  protected readonly ar = arNum;

  protected readonly open = computed(() => this.repo.all().filter((t) => !t.done));
  protected readonly late = computed(() => {
    const k0 = todayKey();
    return this.open().filter((t) => t.date && t.date < k0).length;
  });
  protected readonly doneThisWeek = computed(() => {
    const [f, t] = weekRange(new Date()), fk = toDayKey(f), tk = toDayKey(t);
    return this.repo.all().filter((x) => {
      const d = x.doneAt || x.date || '';
      return x.done && d >= fk && d <= tk;
    }).length;
  });
  protected readonly postponed = computed(() => this.open().reduce((s, t) => s + (t.post || 0), 0));
  /** Category with the most open tasks. */
  protected readonly topCategory = computed(() => {
    const bc: Record<string, number> = {};
    this.open().forEach((t) => { if (t.cat) bc[t.cat] = (bc[t.cat] || 0) + 1; });
    return Object.entries(bc).sort((a, b) => b[1] - a[1])[0];
  });
}

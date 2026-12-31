import { Injectable, computed, inject } from '@angular/core';
import { StorageService } from '../../../core/storage/storage.service';
import { ToastService } from '../../../core/ui/toast.service';
import { fromDayKey } from '../../../core/utils/date.utils';
import { uid } from '../../../core/utils/number.utils';
import { Task, linksOf, withLinks } from '../../tasks/domain/task.model';
import { Goal, GoalPeriod, goalOf, goalProgress, goalsOfPeriod, periodKey } from '../domain/goal.model';

/** Reads and writes goals ("g-" records). All reads are signal-based, so templates update by themselves. */
@Injectable({ providedIn: 'root' })
export class GoalsRepository {
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);

  readonly all = computed(() => this.storage.list<Goal>('g-'));

  /** Old: goalsIn(p, pk) */
  goalsIn(p: GoalPeriod, pk: string): Goal[] {
    return goalsOfPeriod(this.all(), p, pk);
  }

  /** Goals of the current week (home card). */
  readonly thisWeek = computed(() => this.goalsIn('week', periodKey('week', new Date())));

  /** Old: gWeekN() */
  readonly weekCount = computed(() => this.thisWeek().length);

  get(k: string): Goal | undefined {
    return this.storage.get<Goal>(k);
  }

  /** The "goal" form. Old: submit data-f="goal" */
  add(title: string, area: string, n: number, p: GoalPeriod, pk: string): void {
    this.storage.put('g-' + uid(), { title, area, n, cur: 0, p, pk, t: Date.now() });
  }

  /** "عدّل الهدف". An old goal without a count keeps its slider when `n` is left empty. */
  edit(k: string, v: { title: string; area: string; n: number; p: GoalPeriod }): void {
    const g = this.get(k);
    if (!g) return;
    const n = v.n || (g.n ? 1 : 0), o = goalOf(g);
    const pk = v.p === o.p ? o.pk : periodKey(v.p, fromDayKey(o.pk));
    this.storage.put(k, { ...g, title: v.title, area: v.area, p: v.p, pk, ...(n ? { n, cur: Math.min(n, g.cur || 0) } : {}) });
    this.toast.show('اتحفظ');
  }

  /** Check/uncheck a goal with n = 1. Old: data-a="gt" */
  toggle(k: string): void {
    const g = this.get(k);
    if (!g) return;
    const c = g.cur ? 0 : 1;
    this.storage.put(g.k, { ...g, cur: c });
    if (c) this.toast.show('عاش! خلصت «' + g.title + '»');
  }

  /** + / − on a counted goal. Old: data-a="gc" */
  count(k: string, by: number): void {
    const g = this.get(k);
    if (!g) return;
    const c = Math.max(0, Math.min(g.n || 0, (g.cur || 0) + by));
    this.storage.put(g.k, { ...g, cur: c });
    if (c >= (g.n || 0) && (g.cur || 0) < (g.n || 0)) this.toast.show('عاش! خلصت «' + g.title + '»');
  }

  /** Slider of old goals without a count. Old: change data-a="gp" */
  setPercent(k: string, pct: number): void {
    const g = this.get(k);
    if (g) this.storage.put(g.k, { ...g, pct });
  }

  /** A task linked to a goal was done (+1) or undone (−1). Old: gBump */
  bump(k: string | undefined, by: number): void {
    const g = k ? this.get(k) : undefined;
    if (!g || !g.n) return;
    this.storage.put(g.k, { ...g, cur: Math.max(0, Math.min(g.n, (g.cur || 0) + by)) });
  }

  /** Copy what is left of last period's unfinished goals into this period, with their open tasks. Old: data-a="gcarry" */
  carryOver(p: GoalPeriod, pk: string, previous: Goal[]): void {
    const t = Date.now();
    const writes: Array<[string, object]> = [], ids: Record<string, string> = {};
    previous.forEach((x, i) => {
      const left = x.n ? x.n - (x.cur || 0) : 1;
      writes.push([x.k, { ...x, moved: true }]);
      const id = 'g-' + uid() + i;
      writes.push([id, { title: x.title, area: x.area, n: left, cur: 0, p, pk, t: t + i }]);
      ids[x.k] = id;
    });
    for (const task of this.storage.list<Task>('t-')) {
      const links = linksOf(task);
      if (!task.done && links.some((l) => ids[l.goal])) writes.push([task.k, withLinks(task, links.map((l) => ({ ...l, goal: ids[l.goal] || l.goal })))]);
    }
    this.storage.putMany(writes);
    this.toast.show('اتنقلوا');
  }

  /** Delete with undo. Old: del(k, title) */
  remove(k: string): void {
    const old = this.get(k);
    if (!old) return;
    this.storage.remove(k);
    this.toast.show('اتمسح: ' + (old.title || ''), () => this.storage.put(k, old));
  }

  /** Unfinished goals of a period that were not carried yet (for "انقل ..."). */
  unfinished(p: GoalPeriod, pk: string): Goal[] {
    return this.goalsIn(p, pk).filter((g) => goalProgress(g) < 100 && !g.moved);
  }
}

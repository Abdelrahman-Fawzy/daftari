import { Injectable, computed, inject } from '@angular/core';
import { StorageService } from '../../../core/storage/storage.service';
import { ToastService } from '../../../core/ui/toast.service';
import { addDays, formatDay, toDayKey, todayKey } from '../../../core/utils/date.utils';
import { arNum, uid } from '../../../core/utils/number.utils';
import { GoalsRepository } from '../../goals/data/goals.repository';
import { Task, TaskFields, completesGoal, groupByDate, nextRepeatDate, withRepeatDate } from '../domain/task.model';

/** Reads and writes tasks ("t-" records). Ports the actions of the old tEvent / tSubmit. */
@Injectable({ providedIn: 'root' })
export class TasksRepository {
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);
  private readonly goals = inject(GoalsRepository);

  readonly all = computed(() => this.storage.list<Task>('t-'));

  /** Old: tBy() */
  readonly tasksByDay = computed(() => groupByDate(this.all()));

  /** Tasks linked to each goal: open ones first (by date), then the done ones, last done first. */
  readonly tasksByGoal = computed(() => {
    const by: Record<string, Task[]> = {};
    for (const t of this.all()) if (t.goal) (by[t.goal] ??= []).push(t);
    for (const list of Object.values(by))
      list.sort((a, b) => +!!a.done - +!!b.done
        || (a.done ? (b.doneAt || '').localeCompare(a.doneAt || '') : (a.date || '9').localeCompare(b.date || '9')) || (a.t || 0) - (b.t || 0));
    return by;
  });

  get(k: string): Task | undefined {
    return this.storage.get<Task>(k);
  }

  /** Done / not done. A repeating task makes its next copy. Old: tToggle */
  toggle(id: string): void {
    const t = this.get(id);
    if (!t) return;
    if (!t.done) {
      const g = t.goal ? this.goals.get(t.goal) : undefined, full = !!g && completesGoal(t, g.n);
      const o: Task = { ...t, done: true, doneAt: todayKey(), gb: full ? 1 : 0 };
      let msg = g && !full ? 'عاش! دي خطوة في «' + g.title + '»' : 'عاش!';
      if (t.rep) {
        const nid = 't-' + uid(), nd = nextRepeatDate(t);
        this.storage.put(nid, {
          ...t, k: nid, date: toDayKey(nd), done: false, doneAt: '', gb: undefined,
          subs: (t.subs || []).map((s) => ({ ...s, d: false })), top: '', post: 0, nx: '', t: Date.now(),
        });
        o.nx = nid;
        msg = 'عاش! والمرة الجاية ' + formatDay(nd);
      }
      if (full) this.goals.bump(t.goal, 1);
      this.storage.put(id, o);
      this.toast.show(msg);
    } else {
      const o: Task = { ...t, done: false, doneAt: '' };
      if (t.nx) {
        // Undo the next copy too, unless it was already done.
        const n = this.get(t.nx);
        if (n && !n.done) this.storage.remove(t.nx);
        o.nx = '';
      }
      if (t.gb !== 0) this.goals.bump(t.goal, -1);
      this.storage.put(id, o);
    }
  }

  /** ★ one of today's top 3 (max 3). Old: data-a="ttop" */
  toggleTop(id: string): void {
    const t = this.get(id);
    if (!t) return;
    const tk = todayKey();
    if (t.top === tk) {
      this.storage.put(id, { ...t, top: '' });
      return;
    }
    if (this.all().filter((x) => x.top === tk && !x.done).length >= 3) {
      this.toast.show('عندك ٣ بالفعل. شيل واحدة الأول.');
      return;
    }
    this.storage.put(id, { ...t, top: tk });
  }

  /** ↷ move to tomorrow. Old: data-a="tpost" */
  postpone(id: string): void {
    const t = this.get(id);
    if (!t) return;
    this.storage.put(id, { ...t, date: toDayKey(addDays(new Date(), 1)), post: (t.post || 0) + 1, top: '' });
    this.toast.show('اتأجلت لبكره');
  }

  /** Old: data-a="tsub" */
  toggleStep(id: string, i: number): void {
    const t = this.get(id);
    if (!t) return;
    const s = [...(t.subs || [])];
    s[i] = { ...s[i], d: !s[i].d };
    this.storage.put(id, { ...t, subs: s });
  }

  /** Old: data-a="tsdel" */
  deleteStep(id: string, i: number): void {
    const t = this.get(id);
    if (!t) return;
    const s = [...(t.subs || [])];
    s.splice(i, 1);
    this.storage.put(id, { ...t, subs: s });
  }

  /** Old: submit data-f="tsub" */
  addStep(id: string, x: string): void {
    const t = this.get(id);
    if (t) this.storage.put(t.k, { ...t, subs: [...(t.subs || []), { x: x.trim(), d: false }] });
  }

  /** Quick add from the day card. Old: submit data-f="task" */
  addForDay(title: string, time: string, dayKey: string): void {
    this.storage.put('t-' + uid(), { title: title.trim(), date: dayKey, time, done: false, pr: 0, cat: '', subs: [], t: Date.now() });
  }

  /** "مهمة جديدة" form. Old: submit data-f="task2" */
  add(fields: TaskFields): void {
    this.storage.put('t-' + uid(), { ...withRepeatDate(fields), done: false, subs: [], t: Date.now() });
  }

  /** "احفظ التعديل". Old: submit data-f="tedit" */
  edit(id: string, fields: TaskFields): void {
    const x = this.get(id);
    if (!x) return;
    this.storage.put(x.k, { ...x, ...withRepeatDate(fields) });
    this.toast.show('اتحفظ');
  }

  /** "مسح المكتمل" with undo. Old: data-a="tdone" */
  clearDone(): void {
    const old = this.all().filter((x) => x.done);
    if (!old.length) return;
    this.storage.removeMany(old.map((x) => x.k));
    this.toast.show('اتمسحت ' + arNum(old.length) + ' مهمة مكتملة', () => this.storage.putMany(old.map((x) => [x.k, x])));
  }

  /** Delete with undo. Old: del(k, title) */
  remove(k: string): void {
    const old = this.get(k);
    if (!old) return;
    this.storage.remove(k);
    this.toast.show('اتمسح: ' + (old.title || old.cat || ''), () => this.storage.put(k, old));
  }
}

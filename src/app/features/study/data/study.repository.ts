import { Injectable, computed, inject } from '@angular/core';
import { StorageService } from '../../../core/storage/storage.service';
import { ToastService } from '../../../core/ui/toast.service';
import { todayKey } from '../../../core/utils/date.utils';
import { uid } from '../../../core/utils/number.utils';
import { Exam, LooseLesson, Pomodoro, ReviewItem, StudyConfig, StudyLesson, StudyPhase, StudyPlan, StudyResource, StudySession } from '../domain/study.models';
import { STUDY_DEFAULTS, inDaysText, minutesByDay, nextReview, positiveNumber, reviewLesson, reviewQueue, toggleLesson } from '../domain/study.rules';

/**
 * Reads and writes all study records (plans, sessions, exams, settings).
 * Everything is a signal, so templates update by themselves after a write.
 */
@Injectable({ providedIn: 'root' })
export class StudyRepository {
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);

  /** [SC] */
  readonly config = computed<StudyConfig>(() => ({ ...STUDY_DEFAULTS, ...(this.storage.get<Partial<StudyConfig>>('scfg') || {}) }));
  /** Oldest first [plans] */
  readonly plans = computed(() => this.storage.list<StudyPlan>('sp-').sort((a, b) => (a.t || 0) - (b.t || 0)));
  /** [sess] */
  readonly sessions = computed(() => this.storage.list<StudySession>('ss-'));
  /** Exams without a date go last */
  readonly exams = computed(() => this.storage.list<Exam>('ex-').sort((a, b) => (a.date || '9').localeCompare(b.date || '9')));
  /** Lessons to review, soonest first */
  /** Saving goals are saved under "sv-" too (old keys), and only a lesson has the name in "n". */
  readonly reviews = computed(() => reviewQueue(this.plans(), this.storage.list<LooseLesson>('sv-').filter((x) => x.n !== undefined)));
  /** The running timer or undefined [pomo] */
  readonly pomodoro = computed(() => this.storage.get<Pomodoro>('pomo'));
  /** The last "plan|phase" studied, to pre-select the dropdowns [get('slast')?.v] */
  readonly lastPhase = computed(() => this.storage.get<{ v: string }>('slast')?.v ?? '');
  /** Minutes per day, all days [sBy] */
  readonly minutesByDay = computed(() => minutesByDay(this.sessions()));

  /** Minutes studied on a day [sMinDay] */
  minutesOn(dayKey: string): number {
    return this.minutesByDay()[dayKey] || 0;
  }

  /** Nothing to show for this day: no plans, no study, no timer [sEmpty] */
  isEmpty(dayKey: string): boolean {
    return !this.plans().length && !this.reviews().length && !this.minutesOn(dayKey) && !this.pomodoro();
  }

  /* ---------- settings ---------- */

  /** Daily goal in minutes, days per week typed as a number [sChange 'scfg'] */
  setConfig(field: 'daily' | 'days', typed: string): void {
    const x = positiveNumber(typed);
    if (!x) return;
    this.storage.put('scfg', { ...this.config(), [field]: field === 'daily' ? Math.round(x) : Math.min(7, Math.round(x)) });
  }

  rememberPhase(value: string): void {
    this.storage.put('slast', { v: value || '' });
  }

  /* ---------- sessions ---------- */

  /** [addSess] */
  addSession(s: Omit<StudySession, 'k' | 't'>): string {
    const id = 'ss-' + uid();
    this.storage.put(id, { t: Date.now(), ...s });
    return id;
  }

  editSession(id: string, fields: Omit<StudySession, 'k' | 't'>): void {
    const s = this.storage.get<StudySession>(id);
    if (!s) return;
    this.storage.put(id, { ...s, ...fields });
    this.toast.show('اتحفظ');
  }

  deleteSession(id: string): void {
    this.removeWithUndo(id, 'وقت المذاكرة');
  }

  /* ---------- plans ---------- */

  addPlan(name: string, due = ''): void {
    this.storage.put('sp-' + uid(), { name: name.trim(), due, phases: [], t: Date.now() });
  }

  editPlan(planKey: string, name: string, due: string): void {
    const p = this.storage.get<StudyPlan>(planKey);
    if (!p) return;
    this.storage.put(p.k, { ...p, name, due });
    this.toast.show('اتحفظ');
  }

  /** Deletes with "تراجع" [del] */
  deletePlan(planKey: string): void {
    const p = this.storage.get<StudyPlan>(planKey);
    if (p) this.removeWithUndo(planKey, p.name);
  }

  /* ---------- phases ---------- */

  addPhase(planKey: string, name: string, minutes: string): void {
    const p = this.storage.get<StudyPlan>(planKey);
    if (!p) return;
    const phase: StudyPhase = { id: 'p' + uid(), n: name.trim(), h: positiveNumber(minutes) / 60, res: [], lessons: [] };
    this.storage.put(p.k, { ...p, phases: [...(p.phases || []), phase] });
  }

  editPhase(planKey: string, phaseId: string, name: string, minutes: string): void {
    this.updatePhase(planKey, phaseId, (x) => ({ ...x, n: name.trim(), h: positiveNumber(minutes) / 60 }));
  }

  deletePhase(planKey: string, phaseId: string): void {
    const p = this.storage.get<StudyPlan>(planKey);
    if (!p) return;
    this.storage.put(planKey, { ...p, phases: (p.phases || []).filter((x) => x.id !== phaseId) });
    this.toast.show('اتمسحت المرحلة', () => this.storage.put(planKey, p));
  }

  /** Change one phase of a plan [updPh] */
  updatePhase(planKey: string, phaseId: string, change: (x: StudyPhase) => StudyPhase): void {
    const p = this.storage.get<StudyPlan>(planKey);
    if (!p) return;
    this.storage.put(planKey, { ...p, phases: (p.phases || []).map((x) => (x.id === phaseId ? change({ ...x }) : x)) });
  }

  /* ---------- lessons and resources ---------- */

  addLesson(planKey: string, phaseId: string, name: string): void {
    const lesson: StudyLesson = { id: uid(), n: name.trim(), done: '', rv: 0, rd: '' };
    this.updatePhase(planKey, phaseId, (x) => ({ ...x, lessons: [...(x.lessons || []), lesson] }));
  }

  changeLesson(planKey: string, phaseId: string, i: number, change: (l: StudyLesson) => StudyLesson): void {
    this.updatePhase(planKey, phaseId, (x) => {
      const ls = [...(x.lessons || [])];
      if (ls[i]) ls[i] = change(ls[i]);
      return { ...x, lessons: ls };
    });
  }

  /** ✓ on a lesson: done today / not done [sEvent 'sles'] */
  toggleLesson(planKey: string, phaseId: string, i: number): void {
    let done = false;
    this.changeLesson(planKey, phaseId, i, (l) => { const n = toggleLesson(l, todayKey()); done = !!n.done; return n; });
    if (done) this.toast.show('عاش! الدرس هيرجعلك للمراجعة بكره');
  }

  /** "راجعته" [sEvent 'srev'] */
  markReviewed(x: ReviewItem): void {
    const key = x.inPlan?.plan ?? x.id, old = this.storage.get(key), next = nextReview(reviewLesson(x.lesson, todayKey()));
    if (!old) return;
    if (x.inPlan) this.changeLesson(x.inPlan.plan, x.inPlan.phase, x.inPlan.index, (l) => reviewLesson(l, todayKey()));
    else if (next) this.storage.put(key, reviewLesson(x.lesson, todayKey()));
    else this.storage.remove(key);
    const text = next ? 'عاش! المراجعة الجاية ' + inDaysText(next, todayKey()) : 'عاش! خلصت مراجعات الدرس ده كلها';
    this.toast.show(text, () => this.storage.put(key, old));
  }

  /** A lesson to review without a plan, studied on `day`. */
  addLooseLesson(name: string, day: string): void {
    if (!name.trim()) return;
    const lesson: StudyLesson = { id: uid(), n: name.trim(), done: day || todayKey(), rv: 0, rd: '' }, next = nextReview(lesson)!;
    this.storage.put('sv-' + uid(), lesson);
    this.toast.show('اتضاف، مراجعته ' + inDaysText(next, todayKey()));
  }

  deleteLooseLesson(x: ReviewItem): void {
    this.removeWithUndo(x.id, x.lesson.n);
  }

  editLooseLesson(id: string, name: string, day: string): void {
    const l = this.storage.get<LooseLesson>(id);
    if (!l) return;
    this.storage.put(id, { ...l, n: name, done: day || l.done });
    this.toast.show('اتحفظ');
  }

  deleteLesson(planKey: string, phaseId: string, i: number): void {
    const p = this.storage.get<StudyPlan>(planKey);
    this.updatePhase(planKey, phaseId, (x) => ({ ...x, lessons: (x.lessons || []).filter((_, j) => j !== i) }));
    if (p) this.toast.show('اتمسح الدرس', () => this.storage.put(planKey, p));
  }

  /** The link must start with http(s):// [sSubmit 'sres'] */
  addResource(planKey: string, phaseId: string, title: string, url: string): boolean {
    const r = this.resource(title, url);
    if (r) this.updatePhase(planKey, phaseId, (x) => ({ ...x, res: [...(x.res || []), r] }));
    return !!r;
  }

  editResource(planKey: string, phaseId: string, i: number, title: string, url: string): boolean {
    const r = this.resource(title, url);
    if (r) this.updatePhase(planKey, phaseId, (x) => ({ ...x, res: (x.res || []).map((o, j) => (j === i ? r : o)) }));
    return !!r;
  }

  private resource(title: string, url: string): StudyResource | null {
    const u = url.trim();
    if (/^https?:\/\//i.test(u)) return { t: title.trim(), u };
    this.toast.show('اللينك لازم يبدأ بـ https://');
    return null;
  }

  deleteResource(planKey: string, phaseId: string, i: number): void {
    const p = this.storage.get<StudyPlan>(planKey);
    this.updatePhase(planKey, phaseId, (x) => ({ ...x, res: (x.res || []).filter((_, j) => j !== i) }));
    if (p) this.toast.show('اتمسح المصدر', () => this.storage.put(planKey, p));
  }

  /* ---------- exams ---------- */

  addExam(name: string, date: string): void {
    this.storage.put('ex-' + uid(), { name: name.trim(), date: date || '', scores: [], t: Date.now() });
  }

  /** A practice-test score, capped at 100 [sSubmit 'sxs'] */
  addExamScore(examKey: string, typed: string): void {
    const x = this.storage.get<Exam>(examKey);
    if (x) this.storage.put(x.k, { ...x, scores: [...(x.scores || []), { d: todayKey(), s: Math.min(100, positiveNumber(typed)) }] });
  }

  /** Name, date and the practice scores; a score left empty is deleted. */
  editExam(examKey: string, name: string, date: string, scores: string[]): void {
    const x = this.storage.get<Exam>(examKey);
    if (!x) return;
    const list = (x.scores || []).map((o, i) => ({ ...o, s: Math.min(100, positiveNumber(scores[i])), keep: scores[i]?.trim() !== '' }));
    this.storage.put(examKey, { ...x, name: name.trim(), date, scores: list.filter((o) => o.keep).map(({ d, s }) => ({ d, s })) });
    this.toast.show('اتحفظ');
  }

  deleteExam(examKey: string): void {
    const x = this.storage.get<Exam>(examKey);
    if (x) this.removeWithUndo(examKey, x.name || 'الجلسة');
  }

  /* ---------- timer record ---------- */

  savePomodoro(p: Pomodoro): void {
    this.storage.put('pomo', p);
  }

  clearPomodoro(): void {
    this.storage.remove('pomo');
  }

  private removeWithUndo(key: string, label: string): void {
    const old = this.storage.get(key);
    this.storage.remove(key);
    if (old) this.toast.show('اتمسح: ' + label, () => this.storage.put(key, old));
  }
}

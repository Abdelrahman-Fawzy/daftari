import { addDays, fromDayKey, toDayKey } from '../../../core/utils/date.utils';

/** A step inside a task. */
export interface SubTask {
  x: string;
  d: boolean;
}

/** A task record, saved under "t-<id>" (same fields as the old app). */
export interface Task {
  k: string;
  title: string;
  /** Day key, or '' = no date. */
  date?: string;
  time?: string;
  done?: boolean;
  /** Day it was finished. */
  doneAt?: string;
  /** Priority: index in PRIORITIES. */
  pr?: number;
  cat?: string;
  /** Repeat: a key of REPEATS, or ''. */
  rep?: RepeatId | '';
  /** Key of a linked goal ("g-..."). */
  goal?: string;
  /** What finishing it does to the goal: 'part' = only a step of it, 'all' = finishes it or adds one to its count. */
  gp?: 'part' | 'all' | '';
  /** On a done task: 1 = it changed the goal, 0 = it did not (missing on tasks done in older versions, which did). */
  gb?: 0 | 1;
  subs?: SubTask[];
  /** Day key when it was starred as one of today's top 3. */
  top?: string;
  /** How many times it was postponed. */
  post?: number;
  /** Key of the next copy created when a repeating task was finished. */
  nx?: string;
  t?: number;
}

export type RepeatId = 'd' | 'wd' | 'w' | 'm';

/** Old: TCATS, TPR, REPN */
export const CATEGORIES = ['شغل', 'بيت', 'دين', 'شخصي', 'مشاوير', 'أخرى'];
export const PRIORITIES = ['عادي', 'مهم', 'مهم وعاجل'];
export const REPEATS: Record<RepeatId, string> = { d: 'كل يوم', wd: 'أيام الشغل', w: 'كل أسبوع', m: 'كل شهر' };

const doneNum = (t: Task) => +!!t.done;

/** Tasks page order: open first, higher priority, earlier time, older. Old: tSort */
export const sortTasks = (a: Task, b: Task) =>
  doneNum(a) - doneNum(b) ||
  (b.pr || 0) - (a.pr || 0) ||
  (a.time || '99').localeCompare(b.time || '99') ||
  (a.t || 0) - (b.t || 0);

/** Day card order: time before priority. Old: tSortDay */
export const sortTasksOfDay = (a: Task, b: Task) =>
  doneNum(a) - doneNum(b) ||
  (a.time || '99').localeCompare(b.time || '99') ||
  (b.pr || 0) - (a.pr || 0) ||
  (a.t || 0) - (b.t || 0);

/** One repeat step after `d`. Workdays skip Friday and Saturday. Old: tStep */
export function repeatStep(r: RepeatId | '' | undefined, d: Date): Date {
  if (r === 'd') return addDays(d, 1);
  if (r === 'w') return addDays(d, 7);
  if (r === 'wd') {
    let n = addDays(d, 1);
    while (n.getDay() > 4) n = addDays(n, 1);
    return n;
  }
  // Monthly: same day next month, or its last day if shorter.
  const x = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  x.setDate(Math.min(d.getDate(), new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate()));
  return x;
}

/** Next date (after today) of a repeating task. Old: tNext */
export function nextRepeatDate(t: Task): Date {
  const tk = toDayKey(new Date());
  let n = repeatStep(t.rep, fromDayKey(t.date || tk));
  while (toDayKey(n) <= tk) n = repeatStep(t.rep, n);
  return n;
}

export interface TaskGroup {
  id: 'late' | 'today' | 'tom' | 'week' | 'later' | 'none';
  name: string;
  tasks: Task[];
}

/** Late / today / tomorrow / this week / later / no date (empty groups dropped). Old: tGroups */
export function groupTasks(ts: Task[], now = new Date()): TaskGroup[] {
  const k0 = toDayKey(now), k1 = toDayKey(addDays(now, 1)), k7 = toDayKey(addDays(now, 7));
  const defs: Array<[TaskGroup['id'], string, (t: Task) => boolean]> = [
    ['late', 'فات ميعادها', (t) => !!t.date && t.date < k0],
    ['today', 'النهارده', (t) => t.date === k0],
    ['tom', 'بكره', (t) => t.date === k1],
    ['week', 'الأسبوع ده', (t) => !!t.date && t.date > k1 && t.date <= k7],
    ['later', 'بعدين', (t) => !!t.date && t.date > k7],
    ['none', 'من غير ميعاد', (t) => !t.date],
  ];
  return defs
    .map(([id, name, f]) => ({ id, name, tasks: ts.filter(f).sort(sortTasks) }))
    .filter((g) => g.tasks.length);
}

/** The editable fields of the big task form (new / edit). */
export type TaskFields = Pick<Task, 'title' | 'date' | 'time' | 'pr' | 'cat' | 'rep' | 'goal' | 'gp'>;

/** Read and clean the big task form. Old: fields() in tSubmit */
export function readTaskFields(v: FormData): TaskFields {
  const s = (name: string) => String(v.get(name) ?? '');
  const rep = s('rep');
  return {
    title: s('title').trim(),
    date: s('date'),
    time: s('time'),
    pr: Math.max(0, Math.min(2, parseInt(s('pr')) || 0)),
    cat: s('cat'),
    rep: rep in REPEATS ? (rep as RepeatId) : '',
    goal: s('goal'),
    gp: s('gp') === 'part' || s('gp') === 'all' ? (s('gp') as 'part' | 'all') : '',
  };
}

/**
 * Does finishing the task finish (or count one for) a goal of `n`?
 * A goal without a count is usually bigger than one task, so there the task is a step unless the user says so.
 */
export const completesGoal = (t: Pick<Task, 'gp'>, n: number | undefined) => (t.gp ? t.gp === 'all' : (n || 0) > 1);

/** A repeating task needs a start day: today when left empty. Old: tSubmit */
export function withRepeatDate(o: TaskFields): TaskFields {
  return o.rep && !o.date ? { ...o, date: toDayKey(new Date()) } : o;
}

/** Tasks that have a date, grouped by it: { "2026-12-17": [...] }. Old: tBy() (13-stats-v2.js) */
export function groupByDate(ts: Task[]): Record<string, Task[]> {
  const by: Record<string, Task[]> = {};
  for (const t of ts) if (t.date) (by[t.date] ??= []).push(t);
  return by;
}

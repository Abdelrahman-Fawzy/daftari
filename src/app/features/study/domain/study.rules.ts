/**
 * Study rules: plain functions, no Angular, no storage.
 * Old-app names are given in the comments so they are easy to find.
 */
import { addDays, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { arNum, formatDuration } from '../../../core/utils/number.utils';
import { LooseLesson, ReviewItem, StudyConfig, StudyLesson, StudyPhase, StudyPlan, StudySession } from './study.models';

/** Old SC() defaults: 2 hours a day, 6 days a week. */
export const STUDY_DEFAULTS: StudyConfig = { daily: 120, days: 6 };

/** Days between reviews of a finished lesson [RVI]. */
export const REVIEW_INTERVALS = [1, 3, 7, 30];

/** The Pomodoro lengths the "مدة الجلسة" button cycles through. */
export const POMODORO_LENGTHS = [25, 50, 15];

/** Break length after a work session, in minutes. */
export const BREAK_MINUTES = 5;

/** Minutes -> "ساعة و٣٠ دقيقة" or "٤٠ دقيقة" [fH] */
export const formatHours = formatDuration;

/** Milliseconds -> "25:00" [mmss] */
export function formatClock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/** A number typed by the user, never negative [pnum] */
export function positiveNumber(v: unknown): number {
  return Math.max(0, parseFloat(String(v ?? '').replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))) || 0);
}

const sumMinutes = (list: StudySession[]) => list.reduce((a, s) => a + (+s.min || 0), 0);

/** Minutes studied on a day [sMinDay] */
export const minutesOnDay = (sessions: StudySession[], dayKey: string) => sumMinutes(sessions.filter((s) => s.date === dayKey));

/** Minutes per day for all days at once [sBy() in stats] */
export function minutesByDay(sessions: StudySession[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of sessions) out[s.date] = (out[s.date] || 0) + (+s.min || 0);
  return out;
}

/** [phMin] */
export const phaseMinutes = (sessions: StudySession[], planKey: string, phaseId: string) =>
  sumMinutes(sessions.filter((s) => s.plan === planKey && s.ph === phaseId));

/** [plMin] */
export const planMinutes = (sessions: StudySession[], planKey: string) => sumMinutes(sessions.filter((s) => s.plan === planKey));

/** The hours are saved as a fraction (2.25), so round them back to whole minutes. */
export const plannedMinutes = (x: StudyPhase) => Math.round((+x.h || 0) * 60);

/** Planned minutes of all phases [sTot] */
export const planTotalMinutes = (p: StudyPlan) => (p.phases || []).reduce((a, x) => a + plannedMinutes(x), 0);

/**
 * Phase progress 0-100 [phPct]: the average of "hours done / planned hours"
 * and "lessons done / lessons", using whichever of the two exists.
 */
export function phasePercent(sessions: StudySession[], planKey: string, x: StudyPhase): number {
  const hm = plannedMinutes(x), m = phaseMinutes(sessions, planKey, x.id);
  const ls = x.lessons || [], ld = ls.filter((l) => l.done).length;
  const a = hm ? Math.min(100, (m / hm) * 100) : null;
  const b = ls.length ? (ld / ls.length) * 100 : null;
  return Math.round(a != null && b != null ? (a + b) / 2 : a != null ? a : b != null ? b : 0);
}

/** Plan progress 0-100, phases weighted by their hours [plPct] */
export function planPercent(sessions: StudySession[], p: StudyPlan): number {
  const ps = p.phases || [], tot = ps.reduce((a, x) => a + (+x.h || 1), 0);
  return tot ? Math.round(ps.reduce((a, x) => a + phasePercent(sessions, p.k, x) * (+x.h || 1), 0) / tot) : 0;
}

/**
 * Average minutes per day over the last 21 days, counted from the oldest day
 * that has study (so a new plan is not punished for empty days before it) [sPace].
 * Empty planKey = all study.
 */
export function studyPace(sessions: StudySession[], planKey: string, today: Date): number {
  let sum = 0, first = -1;
  for (let i = 0; i < 21; i++) {
    const k = toDayKey(addDays(today, -i));
    const v = sumMinutes(sessions.filter((s) => s.date === k && (!planKey || s.plan === planKey)));
    if (v) { sum += v; first = i; }
  }
  return first < 0 ? 0 : sum / (first + 1);
}

/** Days in a row with study; today counts only once it has study [sStreak] */
export function studyStreak(sessions: StudySession[], today: Date): number {
  const by = minutesByDay(sessions);
  let d = today, n = 0;
  if (!by[toDayKey(d)]) d = addDays(d, -1);
  while (by[toDayKey(d)]) { n++; d = addDays(d, -1); }
  return n;
}

/** When the lesson should be reviewed next, null when not done or all reviews are done [rvNext] */
export function nextReview(l: StudyLesson): Date | null {
  if (!l.done || (l.rv || 0) >= REVIEW_INTERVALS.length) return null;
  return addDays(fromDayKey(l.rd || l.done), REVIEW_INTERVALS[l.rv || 0]);
}

/** Every lesson waiting for a review, from the plans and the ones added alone, soonest first */
export function reviewQueue(plans: StudyPlan[], loose: LooseLesson[]): ReviewItem[] {
  const out: ReviewItem[] = [];
  const add = (item: Omit<ReviewItem, 'next'>) => {
    const next = nextReview(item.lesson);
    if (next) out.push({ ...item, next });
  };
  for (const plan of plans)
    for (const phase of plan.phases || [])
      (phase.lessons || []).forEach((lesson, index) =>
        add({ id: plan.k + phase.id + index, lesson, from: plan.name + ' · ' + phase.n, inPlan: { plan: plan.k, phase: phase.id, index } }));
  for (const lesson of loose) add({ id: lesson.k, lesson, from: '' });
  return out.sort((x, y) => +x.next - +y.next);
}

/** The ones whose day is today or earlier [dueReviews] */
export const dueReviews = (queue: ReviewItem[], todayKey: string) => queue.filter((x) => toDayKey(x.next) <= todayKey);

/** "بكره" / "بعد ٣ أيام" */
export function inDaysText(d: Date, todayKey: string): string {
  const n = Math.round((+d - +fromDayKey(todayKey)) / 864e5);
  return n <= 0 ? 'النهارده' : n === 1 ? 'بكره' : n === 2 ? 'بعد يومين' : `بعد ${arNum(n)} ${n <= 10 ? 'أيام' : 'يوم'}`;
}

/** Lesson after pressing ✓: done today, or back to not done [sEvent 'sles'] */
export const toggleLesson = (l: StudyLesson, todayKey: string): StudyLesson =>
  l.done ? { ...l, done: '', rv: 0, rd: '' } : { ...l, done: todayKey, rv: 0, rd: '' };

/** Lesson after pressing "راجعته" [sEvent 'srev'] */
export const reviewLesson = (l: StudyLesson, todayKey: string): StudyLesson => ({ ...l, rv: (l.rv || 0) + 1, rd: todayKey });

/** "<plan> · <phase>" or "مذاكرة عامة" [phName] */
export function phaseName(plans: StudyPlan[], planKey: string, phaseId: string): string {
  const p = plans.find((x) => x.k === planKey);
  const x = p && (p.phases || []).find((y) => y.id === phaseId);
  return p ? p.name + (x ? ' · ' + x.n : '') : 'مذاكرة عامة';
}

/** "<planKey>|<phaseId>" (the dropdown value) -> [planKey, phaseId] */
export function splitPhaseValue(v: string): [string, string] {
  const sp = (v || '').split('|');
  return [sp[0] || '', sp[1] || ''];
}

import { arNum } from '../../../core/utils/number.utils';
import { addDays, formatMonth, monthRange, toDayKey, weekRange, yearRange } from '../../../core/utils/date.utils';

/** A goal record, saved under "g-<id>" (same fields as the old app). */
export interface Goal {
  k: string;
  title: string;
  /** One of AREAS. */
  area: string;
  /** Target count. 0/undefined = old-style goal tracked by a percentage slider (`pct`). */
  n?: number;
  cur?: number;
  pct?: number;
  /** Period and the first day of it ("2026-12-12"). Old goals may miss them: see goalOf(). */
  p?: GoalPeriod;
  pk?: string;
  /** True when its unfinished part was carried to the next period. */
  moved?: boolean;
  t?: number;
}

export type GoalPeriod = 'week' | 'month' | 'year';
export const GOAL_PERIODS: GoalPeriod[] = ['week', 'month', 'year'];

/** Life areas, in display order. Old: AREAS (00-top.js). */
export const AREAS = ['الدين', 'الصحة', 'الأسرة', 'الشغل', 'الفلوس', 'التعلّم', 'العلاقات', 'النفس', 'المجتمع', 'المتعة'];

/** Old: GPN, GPT, GPREV */
export const PERIOD_NAME: Record<GoalPeriod, string> = { week: 'الأسبوع', month: 'الشهر', year: 'السنة' };
export const PERIOD_UNIT: Record<GoalPeriod, string> = { week: 'أسبوع', month: 'شهر', year: 'سنة' };
export const PERIOD_PREV: Record<GoalPeriod, string> = {
  week: 'الأسبوع اللي فات',
  month: 'الشهر اللي فات',
  year: 'السنة اللي فاتت',
};

/** First and last day of the period that contains `a`. Old: rng(p, a) */
export function periodRange(p: GoalPeriod, a: Date): [Date, Date] {
  return p === 'week' ? weekRange(a) : p === 'month' ? monthRange(a) : yearRange(a);
}

/** Key of the period = its first day. Old: gPk */
export const periodKey = (p: GoalPeriod, a: Date) => toDayKey(periodRange(p, a)[0]);

/** Move `n` periods back/forward. Old: shiftP */
export function shiftPeriod(p: GoalPeriod, a: Date, n: number): Date {
  if (p === 'week') return addDays(a, 7 * n);
  if (p === 'month') return new Date(a.getFullYear(), a.getMonth() + n, 1);
  return new Date(a.getFullYear() + n, 0, 1);
}

const shortDay = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });

/** "من ١٢ ديسمبر لـ ١٨ ديسمبر" / "ديسمبر ٢٠٢٦" / "٢٠٢٦". Old: rLabel */
export function periodLabel(p: GoalPeriod, a: Date): string {
  const [f, t] = periodRange(p, a);
  if (p === 'week') return `من ${shortDay(f)} لـ ${shortDay(t)}`;
  if (p === 'month') return formatMonth(f);
  return arNum(f.getFullYear()).replace(/٬/g, '');
}

/** Period of a goal; very old goals had none and count as yearly. Old: gOf */
export function goalOf(g: Goal): { p: GoalPeriod; pk: string } {
  return { p: g.p || 'year', pk: g.pk || (g.t ? new Date(g.t) : new Date()).getFullYear() + '-01-01' };
}

/** 0-100. Old: gProg */
export const goalProgress = (g: Goal) =>
  g.n ? Math.min(100, Math.round(((g.cur || 0) / g.n) * 100)) : g.pct || 0;

/** Average progress of a list. Old: gAvg */
export const goalsAverage = (a: Goal[]) =>
  a.length ? Math.round(a.reduce((s, g) => s + goalProgress(g), 0) / a.length) : 0;

/** Goals of one period: unfinished first, then by area, then oldest first. Old: goalsIn (pure part) */
export function goalsOfPeriod(all: Goal[], p: GoalPeriod, pk: string): Goal[] {
  return all
    .filter((g) => {
      const o = goalOf(g);
      return o.p === p && o.pk === pk;
    })
    .sort(
      (a, b) =>
        +(goalProgress(a) >= 100) - +(goalProgress(b) >= 100) ||
        AREAS.indexOf(a.area) - AREAS.indexOf(b.area) ||
        (a.t || 0) - (b.t || 0),
    );
}

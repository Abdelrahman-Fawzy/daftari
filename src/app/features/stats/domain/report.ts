/** The "كشف حساب" report of a period (old stReport). Pure. */
import { arNum } from '../../../core/utils/number.utils';

export interface ReportModel {
  grade: string;
  /** [label, value] rows shown under the grade (the score row is only in the copied text). */
  rows: Array<[string, string]>;
  next: string;
  /** The plain text that "انسخ الكشف" copies. Old: stRepTxt */
  text: string;
}

/** Old: stReport(lab, score, AR, rows) */
export function buildReport(label: string, score: number, areas: Array<{ n: string; v: number }>, extra: Array<[string, string]>): ReportModel {
  const grade = score >= 85 ? 'ممتاز' : score >= 70 ? 'جيد جدًا' : score >= 55 ? 'جيد' : score >= 40 ? 'مقبول' : 'محتاج شغل';
  const so = [...areas].sort((a, b) => b.v - a.v), tp = so[0], lo = so[so.length - 1];
  const L: Array<[string, string]> = [['النسبة', `${arNum(score)}٪ (${grade})`]];
  // Nothing needs work when even the lowest area is complete.
  const allFull = !!lo && Math.round(lo.v) >= 100;
  if (allFull && so.length > 1) L.push(['أقوى حاجة', `كل الأقسام ${arNum(100)}٪`]);
  else if (tp && Math.round(tp.v) > 0) L.push(['أقوى حاجة', `${tp.n} ${arNum(Math.round(tp.v))}٪`]);
  if (lo && lo !== tp && !allFull) L.push(['محتاجة شغل', `${lo.n} ${arNum(Math.round(lo.v))}٪`]);
  L.push(...extra);
  const next = lo && !allFull ? `هدف الفترة الجاية: ${lo.n} يوصل ${arNum(Math.min(100, Math.round(lo.v / 5) * 5 + 10))}٪` : '';
  const text = `كشف حساب ${label} — دفتري اليومي\n` + L.map(([a, b]) => `• ${a}: ${b}`).join('\n') + (next ? `\n${next}` : '');
  return { grade, rows: L.slice(1), next, text };
}

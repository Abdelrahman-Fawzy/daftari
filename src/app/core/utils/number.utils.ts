/** Number helpers. Old-app names in brackets. */

/**
 * A lone Arabic zero looks like a dot and a Latin 0 looks like ٥, so zero is written as a word.
 * Zeros inside a number (١٠, ٠٫٥) stay digits. Big numbers get a badge: ZeroBadgeDirective.
 */
const clearZero = (text: string) => (/^[-\u061c]*٠$/.test(text) ? 'صفر' : text);

/** 12 -> "١٢", 0 -> "صفر" [ar] */
export const arNum = (n: number) => clearZero(Number(n).toLocaleString('ar-EG', { maximumFractionDigits: 0 }));

/** 1.5 -> "١٫٥", 0 -> "صفر" [arf] */
export const arNum1 = (n: number) => clearZero(Number(n).toLocaleString('ar-EG', { maximumFractionDigits: 1 }));

/** 1 "ساعة", 2 "ساعتين", 3 "٣ ساعات", 40 "٤٠ ساعة" */
const counted = (n: number, one: string, two: string, few: string) =>
  n === 1 ? one : n === 2 ? two : `${arNum(n)} ${n >= 3 && n <= 10 ? few : one}`;

/** Minutes -> "٣ ساعات و١٥ دقيقة", "٤٠ دقيقة", 0 -> "صفر دقيقة" */
export function formatDuration(minutes: number): string {
  const total = Math.round(minutes), h = Math.floor(total / 60), m = total % 60;
  const hours = counted(h, 'ساعة', 'ساعتين', 'ساعات'), rest = counted(m, 'دقيقة', 'دقيقتين', 'دقايق');
  return !h ? rest : m ? `${hours} و${rest}` : hours;
}

/** Whole-number percentage, 0 when total is 0 [pc] */
export const percent = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);

/** Short unique id, same format as the old app [uid] */
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/** "١٢٣" or "123" typed by the user -> 123 (Arabic digits allowed). */
export function parseNumber(text: unknown): number {
  return parseFloat(String(text ?? '').replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))));
}

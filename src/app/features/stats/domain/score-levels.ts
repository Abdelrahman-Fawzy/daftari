/** How much a section matters in the day's score. The value is what gets saved as its weight. */
export const LEVELS: Array<{ value: number; name: string }> = [
  { value: 30, name: 'مهم جدًا' },
  { value: 20, name: 'مهم' },
  { value: 10, name: 'عادي' },
  { value: 0, name: 'مش محسوب' },
];

/**
 * Turns saved weights into the levels above. Older versions saved any number
 * from 0 to 100, so those are scaled to the biggest one and rounded.
 */
export function toLevels<K extends string>(weights: Record<K, number>): Record<K, number> {
  const keys = Object.keys(weights) as K[];
  if (keys.every((k) => LEVELS.some((l) => l.value === weights[k]))) return weights;
  const max = Math.max(...keys.map((k) => weights[k] || 0));
  const out = { ...weights };
  for (const k of keys) {
    out[k] = weights[k] > 0 ? Math.max(10, Math.round((weights[k] / max) * 3) * 10) : 0;
  }
  return out;
}

export interface Part { weight: number; percent: number }
export interface Points { of: number; got: number }

/** Splits the day's 100 points between the parts in whole numbers, and gives what each one earned. */
export function dayPoints(parts: Part[], score: number): Points[] {
  const total = parts.reduce((s, p) => s + p.weight, 0);
  if (!total) return parts.map(() => ({ of: 0, got: 0 }));

  const exact = parts.map((p) => (p.weight / total) * 100);
  const of = exact.map(Math.floor);
  const byRemainder = exact.map((_, i) => i).sort((a, b) => exact[b] - of[b] - (exact[a] - of[a]));
  const missing = 100 - of.reduce((s, x) => s + x, 0);
  byRemainder.slice(0, missing).forEach((i) => of[i]++);

  const got = parts.map((p, i) => Math.round((of[i] * p.percent) / 100));
  // Rounding can leave the sum a point or two off the score: settle it on the unfinished parts.
  let diff = score - got.reduce((s, x) => s + x, 0);
  parts.forEach((p, i) => {
    if (p.percent <= 0 || p.percent >= 100) return;
    const fixed = Math.max(0, Math.min(of[i], got[i] + Math.sign(diff)));
    diff -= fixed - got[i];
    got[i] = fixed;
  });
  return of.map((x, i) => ({ of: x, got: got[i] }));
}

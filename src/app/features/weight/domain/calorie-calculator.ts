/** The calorie calculator (old 35-حاسبة-السعرات.js). Mifflin–St Jeor. */

/** Old KCA: activity factor → description. */
export const ACTIVITY_LEVELS: Array<[string, string]> = [
  ['1.2', 'قاعد أغلب اليوم، من غير رياضة'],
  ['1.375', 'خفيف: رياضة ١–٣ أيام'],
  ['1.55', 'متوسط: رياضة ٣–٥ أيام'],
  ['1.725', 'عالي: رياضة ٦–٧ أيام'],
  ['1.9', 'عالي جدًا: شغل بدني ورياضة'],
];

export interface CalorieInput {
  s: 'm' | 'f';
  age: number;
  /** Height cm */
  h: number;
  /** Weight kg */
  w: number;
  /** Activity factor */
  act: number;
  /** Planned kg per week to lose (negative = gain). */
  tp: number;
}

export interface CalorieResult {
  bmr: number;
  tdee: number;
  /** Calories to eat a day. */
  t: number;
  /** The deficit was capped (plan faster than safe). */
  cap: boolean;
  /** Raised to the minimum safe amount. */
  low: boolean;
  lose: boolean;
  gain: boolean;
  /** kg per week that `t` gives. */
  rate: number;
}

/** Old wKc. Null until age, height and weight are given. */
export function calculateCalories(o: CalorieInput): CalorieResult | null {
  if (!(o.age > 0 && o.h > 0 && o.w > 0)) return null;
  const bmr = 10 * o.w + 6.25 * o.h - 5 * o.age + (o.s === 'f' ? -161 : 5), tdee = bmr * o.act;
  let t = tdee, cap = false;
  const lose = o.tp > 0.05, gain = o.tp < -0.05;
  if (lose) {
    let d = o.tp * 1100;
    if (d > 1000) { d = 1000; cap = true; }
    if (d > tdee * 0.25) { d = tdee * 0.25; cap = true; }
    t = tdee - d;
  } else if (gain) t = tdee + Math.min(-o.tp * 1100, 500);
  const floor = o.s === 'f' ? 1200 : 1500;
  let low = false;
  if (lose && t < floor) { t = floor; low = true; }
  const r = (x: number) => Math.round(x / 50) * 50;
  return { bmr: r(bmr), tdee: r(tdee), t: r(t), cap, low, lose, gain, rate: Math.max(0, (tdee - t) / 1100) };
}

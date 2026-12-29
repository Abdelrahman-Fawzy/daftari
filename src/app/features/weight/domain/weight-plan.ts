/**
 * The weight plan rules (old 07-weight.js / 08-weight-extras.js).
 * Plain functions: no Angular, no storage. Everything they need is passed in.
 *
 * Saved data (same as the old app):
 *   "w-cfg"  WeightConfig
 *   "w-log"  { v: { [week]: kg } }          weights week by week (week 0 = start)
 *   "w-days" { walk, water, gym: { "w-d": 1 } } days ticked in the daily tracking
 *   "d-<day>" fields: wa (food 1/2/3), cups, wmin, wstp, sl (sleep hours)
 */
import { addDays, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { arNum, arNum1 } from '../../../core/utils/number.utils';

export interface WeightConfig {
  start: number;
  goal: number;
  /** Liters of water a day. */
  water: number;
  /** Walking minutes a day. */
  walk: number;
  kcal: number;
  weeks: number;
  gym: boolean;
  /** cm, 0 = not given. */
  height: number;
  /** "2026-12-17" */
  startDate: string;
  /** Calorie calculator fields. */
  sex?: 'm' | 'f';
  age?: number;
  act?: string;
}

/** { walk: {"1-3": 1}, water: {...}, gym: {"1-0": 1} } */
export interface WeightDays {
  walk: Record<string, number>;
  water: Record<string, number>;
  gym: Record<string, number>;
}
export type WeightDayType = keyof WeightDays;

/** Old WDEF. No made-up weights: 0 = the user didn't write it yet. */
export const WEIGHT_DEFAULTS = { start: 0, goal: 0, water: 4, walk: 30, kcal: 1800, weeks: 8, gym: false, height: 0 };

/** Old CUP: one cup = 250 ml. */
export const CUP_ML = 250;

/** Food chips of the today card (old WAL). */
export const FOOD_LEVELS: Array<[number, string]> = [[1, 'التزمت بالخطة'], [2, 'خرجت شوية'], [3, 'يوم مفتوح']];

/** Old r1: round to one decimal. */
export const round1 = (x: number) => Math.round(x * 10) / 10;

/** Old f1: Arabic number with up to one decimal. */
export const ar1 = arNum1;

/** Old fD: "١٧ ديسمبر" */
export const shortDate = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });

/** Old wd: short weekday name. */
export const shortWeekday = (d: Date) => d.toLocaleDateString('ar-EG', { weekday: 'short' });

/** Old wc(): saved config over the defaults. */
export function weightConfig(saved: Partial<WeightConfig> | undefined): WeightConfig {
  return { ...WEIGHT_DEFAULTS, startDate: toDayKey(new Date()), ...(saved ?? {}) } as WeightConfig;
}

/** Older versions could save a plan with made-up numbers (115 to 95 kg) that the user never typed. */
export const isMadeUpPlan = (c: Partial<WeightConfig> | undefined) =>
  c?.start === 115 && c.goal === 95 && c.weeks === 8 && !c.height;

/** Old WN(): number of weeks, at least 1. */
export const planWeeks = (c: WeightConfig) => Math.max(1, Math.round(c.weeks));

/** Old tgt: target weight at the end of week w. */
export const targetAt = (c: WeightConfig, w: number) => c.start - ((c.start - c.goal) * w) / planWeeks(c);

/** Old wDate: date of day d (1..7) of week w (1..). */
export const planDate = (c: WeightConfig, w: number, d: number) => addDays(fromDayKey(c.startDate), (w - 1) * 7 + d - 1);

/** Old wNow: which week/day of the plan a day is, or null if outside the plan. */
export function planPosition(c: WeightConfig, dayKey?: string): { w: number; d: number } | null {
  const n = Math.round((fromDayKey(dayKey || toDayKey(new Date())).getTime() - fromDayKey(c.startDate).getTime()) / 864e5);
  if (n < 0 || n >= planWeeks(c) * 7) return null;
  return { w: Math.floor(n / 7) + 1, d: (n % 7) + 1 };
}

/** Old wVals: [start, week1, week2, ...] with undefined where not written. */
export function weeklyValues(c: WeightConfig, log: Record<string, unknown>): Array<number | undefined> {
  const a: Array<number | undefined> = [c.start];
  for (let i = 1; i <= planWeeks(c); i++) a[i] = typeof log[i] === 'number' ? (log[i] as number) : undefined;
  return a;
}

/** Index of the last written weight (0 = start). */
export function lastWrittenIndex(v: Array<number | undefined>): number {
  for (let i = v.length - 1; i >= 0; i--) if (typeof v[i] === 'number') return i;
  return 0;
}

/** Old wCurKg: the last written weight. */
export function currentKg(c: WeightConfig, v: Array<number | undefined>): number {
  for (let i = v.length - 1; i >= 0; i--) if (typeof v[i] === 'number') return v[i] as number;
  return c.start;
}

/** Old wCups: cups of water a day (1..24). */
export const cupsPerDay = (c: WeightConfig) => Math.max(1, Math.min(24, Math.round((c.water * 1000) / CUP_ML)));

/** Old wBurn: calories burned walking (by minutes, or by steps). */
export const walkBurn = (x: { wmin?: number; wstp?: number }, kg: number) =>
  x.wmin ? Math.round(((3.5 * 3.5 * kg) / 200) * x.wmin) : x.wstp ? Math.round(x.wstp * kg * 0.0005) : 0;

/** Old bmiCat */
export const bmiCategory = (b: number) => (b < 18.5 ? 'أقل من الطبيعي' : b < 25 ? 'طبيعي' : b < 30 ? 'زيادة وزن' : 'سمنة');

/** Old wLoss: average kg lost per week up to week w (null if w has no weight). */
export function weekLoss(v: Array<number | undefined>, w: number): number | null {
  if (typeof v[w] !== 'number') return null;
  for (let j = w - 1; j >= 0; j--) if (typeof v[j] === 'number') return round1(((v[j] as number) - (v[w] as number)) / (w - j));
  return null;
}

/**
 * Old stHealth(k, d): the health part of the day score (0..100), or null when
 * the day is outside the plan. Water, walking, food and sleep count equally.
 */
export function healthPercent(c: WeightConfig, days: WeightDays, dayKey: string, d: Record<string, any>): number | null {
  const n = planPosition(c, dayKey);
  if (!n) return null;
  const kk = n.w + '-' + n.d, nc = cupsPerDay(c), a: number[] = [];
  a.push(d['cups'] ? Math.min(100, (d['cups'] / nc) * 100) : days.water[kk] ? 100 : 0);
  a.push(d['wmin'] ? Math.min(100, (d['wmin'] / Math.max(1, c.walk)) * 100) : days.walk[kk] ? 100 : 0);
  if (d['wa']) a.push(d['wa'] === 1 ? 100 : d['wa'] === 2 ? 50 : 0);
  if (d['sl']) a.push(Math.min(100, (d['sl'] / 7) * 100));
  return a.reduce((x, y) => x + y, 0) / a.length;
}

/** Reads a day record (old dayDoc) – passed in so this file stays storage-free. */
export type DayReader = (dayKey: string) => Record<string, any>;

export interface WeekSummary {
  w: number;
  /** Days of the week up to today. */
  n: number;
  /** Food adherence 0..1, null if no day recorded. */
  adh: number | null;
  aN: number;
  /** Open days (wa = 3). */
  op: number;
  cups: number | null;
  mn: number;
  kc: number;
  sl: number | null;
  walkD: number;
  loss: number | null;
}

/** Old wWeek + wLoss: totals of one plan week. */
export function weekSummary(c: WeightConfig, w: number, kg: number, days: WeightDays, v: Array<number | undefined>, day: DayReader): WeekSummary {
  const t = toDayKey(new Date());
  let n = 0, al = 0, aN = 0, op = 0, cu = 0, cN = 0, mn = 0, kc = 0, sl = 0, sN = 0, walkD = 0;
  for (let d = 1; d <= 7; d++) {
    const k = toDayKey(planDate(c, w, d));
    if (k > t) break;
    n++;
    const x = day(k);
    if (x['wa']) { aN++; al += x['wa'] === 1 ? 1 : x['wa'] === 2 ? 0.5 : 0; if (x['wa'] === 3) op++; }
    if (x['cups']) { cN++; cu += x['cups']; }
    mn += x['wmin'] || 0;
    kc += walkBurn(x, kg);
    if (x['sl']) { sN++; sl += x['sl']; }
    if (days.walk[w + '-' + d]) walkD++;
  }
  return { w, n, adh: aN ? al / aN : null, aN, op, cups: cN ? cu / cN : null, mn, kc, sl: sN ? sl / sN : null, walkD, loss: weekLoss(v, w) };
}

/** Old vWeightExtra "ملاحظات": up to 5 notes from the numbers. */
export function weekInsights(c: WeightConfig, weeks: WeekSummary[], v: Array<number | undefined>, nc: number): string[] {
  const ins: string[] = [], kn = weeks.filter((o) => o.loss != null);
  const cmp = (f: (o: WeekSummary) => boolean, a: string, b: string) => {
    const A = kn.filter(f), B = kn.filter((o) => !f(o));
    if (A.length < 2 || B.length < 1) return;
    const m = (x: WeekSummary[]) => x.reduce((s, o) => s + (o.loss as number), 0) / x.length, x = round1(m(A)), y = round1(m(B));
    if (x - y >= 0.2) ins.push(`${a}: نزلت في المتوسط ${ar1(x)} كجم، مقابل ${ar1(y)} ${b}.`);
  };
  cmp((o) => o.walkD >= 5, 'الأسابيع اللي مشيت فيها ٥ أيام أو أكتر', 'في الأسابيع التانية');
  cmp((o) => o.adh != null && o.adh >= 0.8, 'الأسابيع اللي التزمت فيها بالأكل ٨٠٪ أو أكتر', 'في الأسابيع التانية');
  cmp((o) => o.sl != null && o.sl >= 7, 'الأسابيع اللي نمت فيها ٧ ساعات أو أكتر', 'لما نومك كان أقل');
  const rv: number[] = [];
  for (let i = 0; i <= planWeeks(c); i++) if (typeof v[i] === 'number') rv.push(v[i] as number);
  const l3 = rv.slice(-3);
  if (rv.length >= 4 && Math.max(...l3) - Math.min(...l3) <= 0.3 && l3[l3.length - 1] > c.goal)
    ins.push('وزنك ثابت تقريبًا آخر ٣ أوزان. ده طبيعي ساعات، بس لو استمر جرّب تقلل ١٠٠–١٥٠ سعرة أو تزوّد المشي ١٠ دقايق في اليوم.');
  const ll = kn[kn.length - 1];
  if (ll && (ll.loss as number) > 1.5)
    ins.push(`نزلت ${ar1(ll.loss as number)} كجم آخر أسبوع، وده أسرع من الطبيعي. اتأكد إنك واكل بروتين كفاية ومش بتقلل الأكل أكتر من الخطة.`);
  const cur = weeks[weeks.length - 1];
  if (cur && cur.n >= 3) {
    if (cur.cups != null && cur.cups < nc * 0.6)
      ins.push(`متوسط المية الأسبوع ده ${ar1(round1(cur.cups))} كوباية من ${arNum(nc)}. حط إزازة جنبك واشرب كوباية بعد كل صلاة.`);
    if (cur.sl != null && cur.sl < 6.5)
      ins.push(`متوسط نومك الأسبوع ده ${ar1(round1(cur.sl))} ساعة. قلة النوم بتزوّد الجوع، حاول توصل لـ ٧ ساعات.`);
    if (cur.op >= 2) ins.push(`عندك ${arNum(cur.op)} أيام مفتوحة الأسبوع ده. يوم واحد في الأسبوع كفاية عشان الوزن ما يقفش.`);
  }
  return ins.slice(0, 5);
}

/** Old vWeightExtra "الشارات": [name, earned]. */
export function weightBadges(c: WeightConfig, kg: number, v: Array<number | undefined>, weeks: WeekSummary[]): Array<[string, boolean]> {
  const lost = round1(c.start - kg), span = c.start - c.goal, bg: Array<[string, boolean]> = [];
  bg.push(['أول وزن أسبوعي', typeof v[1] === 'number']);
  for (let x = 5; x <= Math.max(5, Math.ceil(span / 5) * 5); x += 5) bg.push([`نزلت ${arNum(x)} كيلو`, lost >= x]);
  bg.push(['٥٪ من وزنك', lost >= c.start * 0.05], ['١٠٪ من وزنك', lost >= c.start * 0.1], ['نص الطريق', span > 0 && lost >= span / 2], ['وصلت لهدفك', span > 0 && kg <= c.goal]);
  if (c.height > 0) {
    const h = c.height / 100;
    if (c.start / (h * h) >= 30) bg.push(['نزلت تحت السمنة في المؤشر', kg / (h * h) < 30]);
    bg.push(['مؤشر طبيعي', kg / (h * h) < 25]);
  }
  bg.push(['أسبوع التزام كامل', weeks.some((o) => o.aN >= 7 && o.adh === 1)]);
  return bg;
}

/** The top of the page (old vWeight: current, lost, left, progress and notes). */
export function progressSummary(c: WeightConfig, v: Array<number | undefined>) {
  const W = planWeeks(c), li = lastWrittenIndex(v), cur = v[li] as number;
  const span = c.start - c.goal, lost = round1(c.start - cur), left = Math.max(0, round1(cur - c.goal));
  const prog = span > 0 ? Math.max(0, Math.min(100, (lost / span) * 100)) : 0;
  const pace = li ? (c.start - cur) / li : 0, tp = span / W, off = round1(cur - targetAt(c, li));
  const notes: string[] = [];
  if (li) {
    notes.push(`معدلك: ${ar1(round1(pace))} كجم في الأسبوع، والمستهدف ${ar1(round1(tp))} كجم.`);
    notes.push(off <= 0 ? `إنت ماشي على المسار أو أسرع منه${off < 0 ? ` بـ ${ar1(-off)} كجم` : ''}.` : `إنت متأخر ${ar1(off)} كجم عن المسار المستهدف للأسبوع ده.`);
    if (left <= 0) notes.push('وصلت لهدفك، مبروك!');
    else if (pace > 0) {
      const dt = addDays(fromDayKey(c.startDate), Math.round((li + left / pace) * 7));
      notes.push(`بالمعدل ده هتوصل لـ ${ar1(c.goal)} كجم حوالي ${dt.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })}.`);
    }
  } else notes.push('سجّل وزنك آخر كل أسبوع في جدول الأوزان، وهنا هيظهرلك معدلك وإمتى هتوصل لهدفك.');
  if (tp > 1) notes.push(`الخطة دي محتاجة تنزل ${ar1(round1(tp))} كجم في الأسبوع، وده أسرع من المعتاد. الأسلم إن الوزن ينزل نص كيلو لكيلو في الأسبوع، فممكن تزوّد عدد الأسابيع.`);
  let bmi: { now: number; goal: number } | null = null;
  if (c.height > 0) {
    const h = c.height / 100;
    bmi = { now: cur / (h * h), goal: c.goal / (h * h) };
  }
  return { cur, lost, left, prog, tp, notes, bmi };
}

/** Old scalelab: scale the grams/ml/pieces written in a food name by r. */
export function scaleLabel(s: string, r: number): string {
  return s.replace(/(\d+(?:\.\d+)?)(\s*)(جم|جرام|مل|حبات|حبة)/g, (_m, n, sp, u) => {
    const v = Math.round(parseFloat(n) * r);
    return (v < 1 ? 1 : v) + sp + u;
  });
}


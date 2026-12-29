/**
 * The meal plan, meal swaps and gym exercise rows (old 07/08-weight + wPlanDay from 31-*.js).
 * Plain functions.
 */
import { Meal, PLANS, PlanDay } from './meal-plans.data';
import { ar1, round1, scaleLabel } from './weight-plan';

/** The plan weeks change every week since 21 Nov 2026 (week 0 / week 1). */
const PLAN_EPOCH = new Date(2026, 10, 21);

/** Old initial `pw`: plan week that fits today. */
export const currentPlanWeek = () => Math.max(0, Math.floor((Date.now() - PLAN_EPOCH.getTime()) / 6048e5)) % 2;

/** Old `(getDay()+1)%7`: plan day index, Saturday = 0. */
export const planDayIndex = (d: Date) => (d.getDay() + 1) % 7;

/**
 * Old wPlanDay(w, i, _, fast): the day's meals. On a fasting day lunch becomes
 * the iftar and breakfast + dinner become the suhoor (same calories, two meals).
 * `pk` keys the saved swaps ("0-3" or "0-3f" for the fasting version).
 */
export function planDay(w: number, i: number, fast: boolean): { day: PlanDay; pk: string } {
  const base = PLANS[w][i], pk = w + '-' + i;
  let m: Meal[] = base.m;
  if (fast) {
    const [b, l, d] = base.m;
    m = [
      { t: 'الفطار (على المغرب)', i: [...l.i], dr: l.dr, pre: 'افطر على تمرة ومية، وبعدين ' },
      { t: 'السحور', i: [...b.i, ...d.i], dr: d.dr, pre: 'مية كتير، و' },
    ];
  }
  return { day: { ...base, f: fast, m }, pk: fast ? pk + 'f' : pk };
}

/** Old wDayK: calories of the day before scaling (default 1800). */
export const dayKcal = (day: PlanDay) => day.m.reduce((s, m) => s + m.i.reduce((a, x) => a + x[1], 0), 0) || 1800;

/** Calories of the day after scaling to the user's kcal (used by the today card). */
export function scaledDayKcal(day: PlanDay, userKcal: number): number {
  const r = userKcal / dayKcal(day);
  return day.m.reduce((s, m) => s + m.i.reduce((t, x) => t + Math.round(x[1] * r), 0), 0);
}

/* ---------- meal swaps ---------- */

/** One choice: name, kcal and protein (g) per 100 g. */
type Food = [name: string, kcal: number, protein: number];

/**
 * Old SWG, extended so every food of the plan has choices.
 * The first group that matches the name wins, so the narrow ones come first; the last one takes the rest.
 */
const SWAP_GROUPS: Array<{ re: RegExp; alt: Food[] }> = [
  // nuts and spreads
  { re: /لوز|طحينة|فول سوداني|مكسرات|عين جمل|كاجو/, alt: [['لوز', 580, 21], ['عين جمل', 655, 15], ['كاجو', 555, 18], ['فول سوداني', 570, 26], ['زبدة فول سوداني', 590, 25], ['طحينة', 595, 17], ['زيتون', 145, 1], ['أفوكادو', 160, 2]] },
  // sweet
  { re: /عسل|مربى|سكر/, alt: [['عسل نحل', 305, 0], ['مربى', 250, 0], ['دبس تمر', 280, 1], ['زبيب', 300, 3], ['تمر', 280, 2]] },
  // soups
  { re: /شوربة/, alt: [['شوربة عدس', 60, 4], ['شوربة خضار', 35, 1], ['شوربة فراخ بالخضار', 45, 4], ['شوربة شوفان', 55, 2], ['شوربة لسان عصفور', 55, 2], ['حمص الشام', 95, 5]] },
  // salads
  { re: /سلطة/, alt: [['سلطة خضرا', 30, 1], ['سلطة طماطم وخيار', 25, 1], ['سلطة زبادي بالخيار', 45, 3], ['سلطة جرجير وطماطم', 25, 2], ['سلطة كرنب وجزر', 35, 1], ['سلطة بنجر', 45, 2], ['خيار وجزر مقطع', 28, 1]] },
  // cooked vegetables
  { re: /خضار|ملوخية|بامية|فاصوليا خضرا|سبانخ|كوسة|بسلة|قرنبيط|بروكلي/, alt: [['خضار سوتيه', 50, 2], ['ملوخية', 50, 2.5], ['بامية', 60, 2], ['فاصوليا خضرا', 55, 2.5], ['كوسة بالصلصة', 45, 1.5], ['سبانخ', 50, 3], ['بسلة وجزر', 80, 4], ['قرنبيط مشوي', 45, 2], ['بروكلي سوتيه', 45, 3]] },
  // dairy
  { re: /زبادي|لبن|جبن|قريش/, alt: [['زبادي لايت', 60, 5], ['زبادي يوناني لايت', 59, 10], ['لبن خالي الدسم', 35, 3.5], ['لبن رايب', 60, 3.5], ['جبنة قريش', 90, 13], ['جبنة بيضاء قليلة الدسم', 200, 16]] },
  // protein
  { re: /فراخ|شيش|سمك|تونة|لحم|كفتة|بيض|كبدة|سجق|شاورما|بانيه|طعمية|فول|جمبري|لانشون|ديك/, alt: [['صدور فراخ مشوية', 165, 31], ['ديك رومي مشوي', 150, 29], ['سمك بلطي مشوي', 130, 26], ['تونة مصفاة من الزيت', 130, 27], ['جمبري مشوي', 100, 23], ['لحمة حمرا قليلة الدهن مشوية', 220, 28], ['كبدة فراخ', 170, 25], ['كفتة مشوية', 250, 22], ['بيض مسلوق', 155, 12.5], ['فول مدمس', 110, 7.5]] },
  // carbs
  { re: /رز|مكرونة|بطاطس|بطاطا|عيش|توست|شوفان|برغل|فريك/, alt: [['رز مطبوخ', 130, 2.7], ['مكرونة مسلوقة', 155, 5.8], ['بطاطس مسلوقة', 87, 1.9], ['بطاطا مشوية', 90, 2], ['عيش بلدي', 250, 9], ['توست أسمر', 250, 12], ['برغل مطبوخ', 83, 3], ['فريك مطبوخ', 127, 4.7], ['شوفان', 380, 13]] },
  // fruit, and anything a future plan adds
  { re: /./, alt: [['موز', 89, 1.1], ['تفاح', 52, 0.3], ['برتقال', 47, 0.9], ['جوافة', 68, 2.6], ['فراولة', 32, 0.7], ['بطيخ', 30, 0.6], ['عنب', 69, 0.7], ['كيوي', 61, 1.1], ['تمر', 280, 2]] },
];

/** Drinks without sugar, almost no calories. */
export const DRINKS = ['مية', 'مية وليمون', 'شاي أو قهوة', 'شاي أخضر', 'ينسون أو كركديه', 'نعناع', 'قرفة', 'زنجبيل وليمون'];

/** Key of a meal's drink in "w-swap". */
export const drinkId = (pk: string, mi: number) => pk + '|' + mi + '|d';

/** Old wGrp */
const swapChoices = (name: string): Food[] => SWAP_GROUPS.find((g) => g.re.test(name))!.alt;

/** A saved swap by its name; it may come from a group the food was in before. */
const savedSwap = (choices: Food[], name: string | undefined): Food | undefined =>
  name ? [...choices, ...SWAP_GROUPS.flatMap((g) => g.alt)].find((x) => x[0] === name) : undefined;

/** Old wGr: grams of a swap with the same calories, rounded to 5. */
const swapGrams = (kcal: number, per100: number) => Math.max(5, Math.round(((kcal / per100) * 100) / 5) * 5);

export interface MealItemView {
  /** "pk|meal|item" key in "w-swap". */
  id: string;
  /** Name shown (scaled grams, or the swap with its grams). */
  name: string;
  /** Original name without the "(...)" when swapped, else null. */
  swappedFrom: string | null;
  kcal: number;
  protein: number;
  /** Original name for the aria-label. */
  original: string;
  /** Choices of the swap panel. */
  choices: Array<{ name: string; grams: string; selected: boolean }>;
  /** "رجّع: ..." label when swapped. */
  restore: string | null;
}

/** Old wIt: one food line of a meal. */
export function mealItem(pk: string, mi: number, ii: number, item: [string, number, number?], r: number, swaps: Record<string, string>): MealItemView {
  const id = pk + '|' + mi + '|' + ii, choices = swapChoices(item[0]), cur = swaps[id], a = savedSwap(choices, cur);
  const nm = a ? `${a[0]} (${swapGrams(item[1], a[1])} جم)` : item[0];
  return {
    id,
    name: scaleLabel(nm, r),
    swappedFrom: a ? item[0].replace(/\s*\(.*\)/, '') : null,
    kcal: Math.round(item[1] * r),
    protein: (a ? (swapGrams(item[1], a[1]) * a[2]) / 100 : item[2] || 0) * r,
    original: item[0],
    choices: choices.map((b) => ({ name: b[0], grams: scaleLabel(swapGrams(item[1], b[1]) + ' جم', r), selected: cur === b[0] })),
    restore: a ? scaleLabel(item[0], r) : null,
  };
}

/* ---------- gym lifts ---------- */

export interface ExerciseView {
  /** "day-exercise" key in "w-lift". */
  id: string;
  name: string;
  sets: string;
  tip: string;
  /** Same weight twice → suggest going up. */
  up: boolean;
  bodyweight: boolean;
  /** Today's weight, or ''. */
  value: string;
  placeholder: string;
}

/** Old wEx: one exercise row. `lifts` = saved [day, kg] list of this exercise. */
export function exercise(i: number, j: number, e: [string, string], lifts: Array<[string, number]>, today: string): ExerciseView {
  const last = lifts[lifts.length - 1], prev = lifts[lifts.length - 2];
  let tip = '', up = false;
  if (last && prev) {
    if (last[1] === prev[1]) { tip = `ثابت على ${ar1(last[1])} كجم مرتين، جرّب ${ar1(last[1] + 2.5)}`; up = true; }
    else { const x = round1(last[1] - prev[1]); tip = `${x > 0 ? '+' : ''}${ar1(x)} كجم عن المرة اللي قبلها`; }
  } else if (last && last[0] !== today) tip = `آخر مرة ${ar1(last[1])} كجم`;
  return {
    id: i + '-' + j, name: e[0], sets: e[1], tip, up,
    bodyweight: /بوزن الجسم|ضغط على الأرض|بلانك|كرانش|مشي|مطاط/.test(e[0]),
    value: last && last[0] === today ? String(last[1]) : '',
    placeholder: last ? String(last[1]) : '—',
  };
}

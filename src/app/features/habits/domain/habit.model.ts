/**
 * A habit, saved in the settings record (cfg().habits). Same field names as the old app.
 * Optional fields are missing on old/suggested habits, so always read them with a default.
 */
export interface Habit {
  id: string;
  name: string;
  /** "quit" = a habit the user wants to stop. Missing = "do". */
  type?: 'do' | 'quit';
  /** One of HABIT_CATEGORIES, or empty. */
  cat?: string;
  /** Times (or amount) per day. Missing = 1. */
  n?: number;
  unit?: string;
  /** Weekdays (Date.getDay()) the habit is due. Missing = every day. */
  days?: number[];
  /** "N times a week, any days". 0/missing = use `days`. */
  per?: number;
  /** Time-of-day group: 'm' | 'a' | 'n' | ''. */
  time?: string;
  /** First day the habit counts (day key). */
  since?: string;
  /** Pause ranges [from, to]; to = '' while still paused, or a coming day when a return date was chosen. */
  pz?: Array<[string, string]>;
}

/**
 * One day's value of a habit (d.h[id]):
 *  - do habits: the count done (old saves `true` for 1).
 *  - quit habits: 2 = stayed away (✓), 1 = slipped (✕), 0/missing = not marked.
 */
export type HabitValue = number;

/** The parts of a day record the habit rules read. */
export interface HabitDay {
  h?: Record<string, unknown>;
  /** The record's own key, "d-2026-12-17". */
  k?: string;
  note?: string;
}

/**
 * Data the rules need from outside (kept as plain functions so the rules stay pure).
 */
export interface HabitData {
  /** Day record of a day key (empty record when nothing saved). Old: dayDoc */
  day(k: string): HabitDay;
  /** True when something was saved for that day. Old: !!get('d-'+k) */
  hasDay(k: string): boolean;
  /** First day key with any saved data (or today). Old: firstK() */
  firstKey: string;
  /** Day the "quit" habits started counting unmarked days as clean. Old: cfg().qcut */
  quitCutoff: string;
}

/** Old: HCATS */
export const HABIT_CATEGORIES = ['دين', 'صحة', 'عقل', 'علاقات', 'شغل', 'أخرى'];

/** Time groups. Old: HT / HTO */
export const HABIT_TIMES: Record<string, string> = { m: 'الصبح', a: 'بعد الشغل', n: 'بالليل', '': 'أي وقت' };
export const HABIT_TIME_ORDER = ['m', 'a', 'n', ''];

/** Above this daily amount the habit gets a number field instead of +/− taps. Old: HBIG */
export const HABIT_BIG = 20;

/** Card colour and icon per category. Old: HCC */
export const HABIT_CATEGORY_STYLE: Record<string, [string, string]> = {
  'دين': ['#2f8f6b', 'prayer'],
  'صحة': ['#c0634a', 'weight'],
  'عقل': ['#7a5ea8', 'reading'],
  'علاقات': ['#b8892e', 'jannah'],
  'شغل': ['#3f6fa8', 'tasks'],
  'أخرى': ['#1f7f7a', 'habits'],
};

/** Suggested habits by group. Old: SUG */
export const HABIT_SUGGESTIONS: Array<[string, string[]]> = [
  ['الروح والإيمان', ['ورد قرآن', 'أذكار الصباح والمساء', 'استغفار ١٠٠ مرة', 'صدقة ولو بسيطة', 'دعاء لحد بظهر الغيب', 'صلاة الضحى', 'قيام الليل ولو ركعتين']],
  ['الجسم والصحة', ['مشي ٣٠ دقيقة', 'رياضة ٢٠ دقيقة', 'شرب ٨ كوبايات مية', 'نوم ٧ ساعات', 'نوم قبل ١٢', 'صحيان بدري', 'أكل خضار وفاكهة', 'يوم من غير سكر']],
  ['العقل والتعلّم', ['قراءة ١٠ صفحات', 'تعلّم حاجة جديدة ١٥ دقيقة', 'سماع بودكاست مفيد', 'كتابة اللي اتعلمته']],
  ['التركيز والتنظيم', ['تخطيط اليوم الصبح', 'أهم مهمة أول حاجة', 'ساعة شغل من غير موبايل', 'ترتيب المكان ١٠ دقايق', 'مراجعة اليوم قبل النوم', 'سوشيال ميديا أقل من ساعة']],
  ['النفس والهدوء', ['٣ حاجات شاكر عليها', '١٠ دقايق هدوء وتفكّر', 'من غير شاشات قبل النوم بساعة', 'كتابة اليوميات']],
  ['الناس والعلاقات', ['كلّم أهلك', 'وقت مع العيلة من غير موبايل', 'رسالة لصاحب', 'كلمة حلوة أو شكر لحد', 'مساعدة حد']],
  ['الفلوس', ['تحويش مبلغ ولو صغير', 'يوم من غير صرف مش ضروري']],
];

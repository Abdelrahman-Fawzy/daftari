import { Injectable, computed, inject } from '@angular/core';
import { StorageService } from '../storage/storage.service';

/** Ids of the app sections (same ids the old app saved). */
export type SectionId =
  | 'ramadan' | 'prayer' | 'qada' | 'qiyam' | 'jannah' | 'quran' | 'habits'
  | 'tasks' | 'goals' | 'money' | 'study' | 'reading' | 'weight';

/** [id, name, description] in the order of the onboarding and settings lists. */
export const SECTIONS: Array<[SectionId, string, string]> = [
  ['ramadan', 'رمضان', 'بيظهر في شعبان ورمضان وشوال: الصيام والختمة والعشر الأواخر'],
  ['prayer', 'الصلاة', 'الصلوات الخمسة والسنن والنوافل ومواعيدها'],
  ['qada', 'الصلوات الفائتة', 'احسب اللي عليك بالسنين والشهور والأيام، وتابع قضاءها'],
  ['qiyam', 'قيام الليل', 'عدد الآيات، وغير غافل وقانت ومقنطر، والثلث الأخير'],
  ['jannah', 'ابني جنتك', 'أذكار وأعمال تبني بيها جنتك: شجر ونخل وبيوت وقصور'],
  ['quran', 'القرآن', 'حفظ ومراجعة وختمات'],
  ['habits', 'العادات', 'الرياضة والأذكار والمية وأي عادة'],
  ['tasks', 'المهام', 'مهام اليوم وأهم ٣'],
  ['goals', 'الأهداف', 'أهداف الأسبوع والشهر'],
  ['money', 'الفلوس', 'المصروف والدخل والميزانية'],
  ['study', 'المذاكرة', 'ساعات المذاكرة وخطط المراجعة'],
  ['reading', 'القراءة', 'الكتب وعدد الصفحات'],
  ['weight', 'الوزن والصحة', 'الوزن والأكل والمشي'],
];

/** Sections ticked by default on the first-run screen. */
export const DEFAULT_SECTIONS: SectionId[] = ['ramadan', 'prayer', 'qiyam', 'jannah', 'quran', 'habits', 'tasks'];

/** The user's settings record ("cfg"). Each feature reads its own fields from here. */
export interface AppSettings {
  sex?: 'm' | 'f';
  sec?: SectionId[];
  secSeen?: SectionId[];
  habits: Array<Record<string, unknown> & { id: string; name: string }>;
  budget: Record<string, number>;
  cats: string[];
  [field: string]: unknown;
}

/** Same defaults as the old app (DEF). */
export const DEFAULT_SETTINGS: AppSettings = {
  habits: [
    { id: 'h1', name: 'ورد قرآن' },
    { id: 'h2', name: 'قراءة ١٠ صفحات' },
    { id: 'h3', name: 'رياضة ٢٠ دقيقة' },
    { id: 'h4', name: 'نوم قبل ١٢' },
  ],
  budget: {},
  cats: ['أكل', 'مواصلات', 'فواتير', 'بيت', 'صحة', 'ترفيه', 'صدقة', 'أخرى'],
};

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly storage = inject(StorageService);

  /** The old app's cfg(). */
  // Missing fields fall back to the defaults, so a partial record can't break a page.
  readonly settings = computed<AppSettings>(() => ({ ...DEFAULT_SETTINGS, ...(this.storage.get<Partial<AppSettings>>('cfg') ?? {}) }));

  /** The old app's MALE(): true unless the user chose "أنثى". */
  readonly isMale = computed(() => this.settings().sex !== 'f');

  /** First visit: no sections chosen and nothing saved yet → show the welcome screen. */
  readonly isNew = computed(
    () => !this.settings().sec && !this.storage.keys().some((k) => k !== 'ui' && k !== 'pomo'),
  );

  /**
   * The old app's secOn(id). Sections added later (jannah, qiyam, ramadan, qada)
   * stay on until the user has seen them in the settings list once.
   */
  isSectionOn(id: SectionId): boolean {
    const s = this.settings();
    if (!s.sec || s.sec.includes(id)) return true;
    return ['jannah', 'qiyam', 'ramadan', 'qada'].includes(id) && !(s.secSeen ?? []).includes(id);
  }

  /** The old app's saveCfg(changes). */
  update(changes: Partial<AppSettings>): void {
    this.storage.put('cfg', { ...this.settings(), ...changes });
  }
}

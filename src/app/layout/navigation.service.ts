import { Injectable, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { SettingsService, SectionId } from '../core/settings/settings.service';
import { RamadanStatusService } from '../features/ramadan/data/ramadan-status.service';

export type ViewId = 'home' | 'guide' | 'stats' | SectionId;

/** Page names in tabs and headers (old VN). */
export const VIEW_NAMES: Record<ViewId, string> = {
  home: 'الرئيسية', guide: 'الدليل', ramadan: 'رمضان', qiyam: 'القيام', qada: 'الفوائت', jannah: 'جنتك', prayer: 'الصلاة',
  quran: 'القرآن', habits: 'العادات', weight: 'الوزن', reading: 'القراءة', study: 'المذاكرة', money: 'الفلوس',
  tasks: 'المهام', goals: 'الأهداف', stats: 'الإحصائيات',
};

/** Pages that record a day and show the day switcher under the title (old DAYV). */
export const DAY_VIEWS: ViewId[] = ['prayer', 'habits', 'weight', 'qiyam', 'jannah', 'ramadan', 'qada'];

const ALL_SECTIONS: SectionId[] = ['ramadan', 'prayer', 'qiyam', 'jannah', 'quran', 'habits', 'tasks', 'goals', 'money', 'study', 'reading', 'weight', 'qada'];
const BOTTOM_ORDER: SectionId[] = ['ramadan', 'prayer', 'qiyam', 'jannah', 'habits', 'quran', 'tasks', 'money', 'goals', 'study', 'reading', 'weight', 'qada'];

/** Current page + which tabs show where (old view + navSync()). */
@Injectable({ providedIn: 'root' })
export class NavigationService {
  private readonly settings = inject(SettingsService);
  private readonly ramadan = inject(RamadanStatusService);

  readonly view = signal<ViewId>('home');

  constructor() {
    inject(Router).events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((e) => {
      const name = (e as NavigationEnd).urlAfterRedirects.replace(/^\//, '').split(/[/?#]/)[0] as ViewId;
      this.view.set(VIEW_NAMES[name] ? name : 'home');
    });
  }

  /** Sections the user follows, in tab order. */
  private readonly middle = computed(() => {
    this.settings.settings();
    return ALL_SECTIONS.filter((v) => this.settings.isSectionOn(v) && (v !== 'ramadan' || this.ramadan.active()));
  });

  /** Top tabs on wide screens. */
  readonly topMain = computed<ViewId[]>(() => {
    const mid = this.middle(), n = mid.length <= 4 ? 4 : 3;
    return ['home', ...mid.slice(0, n), 'stats'];
  });
  readonly topMore = computed<ViewId[]>(() => {
    const mid = this.middle(), n = mid.length <= 4 ? 4 : 3;
    return [...mid.slice(n), 'guide'];
  });

  /** Bottom bar on phones. */
  readonly bottomMain = computed<ViewId[]>(() => {
    const mid = this.middle();
    return ['home', ...BOTTOM_ORDER.filter((v) => mid.includes(v)).slice(0, mid.length <= 3 ? 3 : 2), 'stats'];
  });
  readonly bottomMore = computed<ViewId[]>(() => [...this.middle().filter((v) => !this.bottomMain().includes(v)), 'guide']);
}

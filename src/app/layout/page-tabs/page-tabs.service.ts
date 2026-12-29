import { Injectable, computed, inject, linkedSignal, signal } from '@angular/core';
import { NavigationService, ViewId } from '../navigation.service';

/** One divider of a page. `day` = its content belongs to the chosen day, so the day switcher shows with it. */
export interface PageTab {
  id: string;
  name: string;
  day?: boolean;
}

/**
 * "فواصل الدفتر": a long page is cut into a few dividers, and each one answers one question.
 * The first is what you do today, so the page opens on it. To add a divider: add it here,
 * then show its content in the page with `@if (tabs.is('id'))`.
 */
export const PAGE_TABS: Partial<Record<ViewId, PageTab[]>> = {
  prayer: [{ id: 'day', name: 'اليوم', day: true }, { id: 'month', name: 'الشهر' }, { id: 'progress', name: 'تقدمك' }, { id: 'times', name: 'المواعيد' }],
  habits: [{ id: 'day', name: 'اليوم', day: true }, { id: 'list', name: 'عاداتك' }, { id: 'month', name: 'الشهر' }],
  jannah: [{ id: 'day', name: 'الأذكار', day: true }, { id: 'deeds', name: 'الأعمال', day: true }, { id: 'month', name: 'الشهر' }, { id: 'all', name: 'من الأول' }],
  quran: [{ id: 'day', name: 'وردك' }, { id: 'progress', name: 'تقدمك' }, { id: 'settings', name: 'الإعدادات' }],
  tasks: [{ id: 'open', name: 'المهام' }, { id: 'done', name: 'اللي خلص' }],
  money: [{ id: 'month', name: 'الشهر' }, { id: 'budget', name: 'الميزانية' }, { id: 'savings', name: 'ادخار وديون' }, { id: 'zakat', name: 'الزكاة' }],
  study: [{ id: 'now', name: 'ذاكر' }, { id: 'review', name: 'المراجعة' }, { id: 'plans', name: 'الخطط' }],
  reading: [{ id: 'books', name: 'كتبك' }, { id: 'progress', name: 'تقدمك' }, { id: 'done', name: 'خلصت' }],
  weight: [{ id: 'day', name: 'اليوم', day: true }, { id: 'progress', name: 'تقدمك' }, { id: 'food', name: 'الأكل' }, { id: 'plan', name: 'الخطة' }],
  stats: [{ id: 'summary', name: 'الملخص' }, { id: 'details', name: 'التفاصيل' }, { id: 'year', name: 'السنة' }, { id: 'settings', name: 'الإعدادات' }],
};

@Injectable({ providedIn: 'root' })
export class PageTabsService {
  private readonly nav = inject(NavigationService);

  /** A page that isn't set up yet has nothing to divide (see hideTabsUntil). */
  readonly hidden = signal(false);
  readonly tabs = computed<PageTab[]>(() => (this.hidden() ? [] : PAGE_TABS[this.nav.view()] ?? []));

  /** Every visit starts at the first divider. */
  private readonly selected = linkedSignal<ViewId, string>({
    source: this.nav.view,
    computation: (view) => PAGE_TABS[view]?.[0].id ?? '',
  });
  readonly current = this.selected.asReadonly();
  /** False on the dividers that aren't about one day. */
  readonly aboutDay = computed(() => {
    const tab = this.tabs().find((t) => t.id === this.selected());
    return !tab || !!tab.day;
  });

  is(id: string): boolean {
    return this.selected() === id;
  }

  select(id: string): void {
    this.selected.set(id);
  }
}

import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SettingsService } from './core/settings/settings.service';
import { SyncService } from './core/sync/sync.service';
import { ThemeService } from './core/theme/theme.service';
import { ToastService } from './core/ui/toast.service';
import { OnboardingComponent } from './features/onboarding/onboarding.component';
import { PomodoroService } from './features/study/study.api';
import { AppBarComponent } from './layout/app-bar/app-bar.component';
import { NavigationService, VIEW_NAMES, ViewId } from './layout/navigation.service';
import { PageHeaderComponent } from './layout/page-header/page-header.component';
import { PageTabsService } from './layout/page-tabs/page-tabs.service';
import { SectionClearComponent } from './layout/section-clear/section-clear.component';
import { ResetBoxComponent } from './layout/reset-box/reset-box.component';
import { IconComponent } from './shared/components/icon/icon.component';
import { PickerComponent } from './shared/components/picker/picker.component';
import { PickerInputsDirective } from './shared/directives/picker-inputs.directive';
import { CardLayoutDirective } from './shared/directives/card-layout.directive';
import { FeminineTextDirective } from './shared/directives/feminine-text.directive';
import { TapFeedbackDirective } from './shared/directives/tap-feedback.directive';

/** Pages that show the welcome screen on the very first visit. */
const ONBOARDING_VIEWS: ViewId[] = ['home', 'prayer', 'habits', 'weight', 'ramadan'];

/**
 * The app frame: the bar with the sections (wide screens), the page header,
 * <main>, toast and the bottom bar (phones).
 */
@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive, IconComponent, AppBarComponent, PageHeaderComponent,
    ResetBoxComponent, SectionClearComponent, OnboardingComponent, FeminineTextDirective, CardLayoutDirective,
    PickerInputsDirective, PickerComponent, TapFeedbackDirective,
  ],
  templateUrl: './app.html',
  host: { style: 'display:contents' },
})
export class App {
  protected readonly nav = inject(NavigationService);
  protected readonly tabs = inject(PageTabsService);
  protected readonly toast = inject(ToastService);
  protected readonly sync = inject(SyncService);
  private readonly settings = inject(SettingsService);

  protected readonly names = VIEW_NAMES;

  protected readonly showOnboarding = computed(
    () => this.settings.isNew() && ONBOARDING_VIEWS.includes(this.nav.view()),
  );

  /** Is the "المزيد" menu of the bottom bar open? */
  protected readonly bottomMoreOpen = signal(false);
  protected readonly inBottomMore = computed(() => this.nav.bottomMore().includes(this.nav.view()));

  constructor() {
    this.sync.start();
    inject(ThemeService);
    // The study timer must keep ticking (and finish) on every page, like the old app.
    inject(PomodoroService);

    // body[data-v] drives some of the old CSS.
    effect(() => {
      document.body.dataset['v'] = this.nav.view();
      this.bottomMoreOpen.set(false);
    });

    const closeMenus = (e: Event) => {
      const t = e.target as Element;
      if (!t.closest('#bmore,#bmoreB')) this.bottomMoreOpen.set(false);
    };
    document.addEventListener('click', closeMenus);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('click', closeMenus);
    });
  }
}

import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { THEME_ICON, THEME_NAME, ThemeService } from '../../core/theme/theme.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { NavigationService, VIEW_NAMES } from '../navigation.service';

/** Wide screens: logo, sections and the theme button. Stays on top while scrolling. Phones use the bottom bar. */
@Component({
  selector: 'header[appAppBar]',
  imports: [IconComponent, RouterLink, RouterLinkActive],
  host: { class: 'abar' },
  template: `
    <a class="ablogo" routerLink="/home">
      <span class="hlg" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 19l9-5 9 5"/><path d="M12 14V5.5C10 4 7 3.6 4 4.2v7.6c3-.5 6 0 8 1.7"/><path d="M12 14V5.5c2-1.5 5-1.9 8-1.3v7.6c-3-.5-6 0-8 1.7"/></svg></span>
      <b>دفتري اليومي</b>
    </a>
    <nav class="abnav" aria-label="الأقسام">
      @for (v of nav.topMain(); track v) {
        <a [routerLink]="'/' + v" routerLinkActive="on"><svg [appIcon]="v"></svg><span>{{ names[v] }}</span></a>
      }
      <div class="abmore">
        <button type="button" [class.on]="inMore()" [attr.aria-expanded]="open()" aria-controls="abmenu" (click)="open.set(!open())">
          @if (inMore()) {
            <svg [appIcon]="nav.view()"></svg><span>{{ names[nav.view()] }}</span>
          } @else {
            <svg appIcon="more"></svg><span>المزيد</span>
          }
        </button>
        <div id="abmenu" [hidden]="!open()">
          @for (v of nav.topMore(); track v) {
            <a [routerLink]="'/' + v" routerLinkActive="on"><svg [appIcon]="v"></svg><span>{{ names[v] }}</span></a>
          }
        </div>
      </div>
    </nav>
    <button type="button" class="hib" (click)="theme.next()" [title]="'الوضع: ' + themeName[theme.mode()]"
            [attr.aria-label]="'الوضع: ' + themeName[theme.mode()] + '. دوس عشان تغيّره'">{{ themeIcon[theme.mode()] }}</button>
  `,
})
export class AppBarComponent {
  protected readonly nav = inject(NavigationService);
  protected readonly theme = inject(ThemeService);
  protected readonly names = VIEW_NAMES;
  protected readonly themeIcon = THEME_ICON;
  protected readonly themeName = THEME_NAME;

  /** Is the "المزيد" menu open? */
  protected readonly open = signal(false);
  protected readonly inMore = computed(() => this.nav.topMore().includes(this.nav.view()));

  constructor() {
    effect(() => {
      this.nav.view();
      this.open.set(false);
    });
    const onClick = (e: Event) => { if (!(e.target as Element).closest('.abmore')) this.open.set(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') this.open.set(false); };
    document.addEventListener('click', onClick);
    addEventListener('keydown', onKey);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('click', onClick);
      removeEventListener('keydown', onKey);
    });
  }
}

import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { THEME_ICON, ThemeService } from '../../../core/theme/theme.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { HomeClock } from '../data/home-clock';
import { greeting } from '../domain/home.rules';

/** Logo, greeting, theme / guide / stats buttons (old div.hbar in vHome; header.top is hidden on home). */
@Component({
  selector: 'div[appHomeTopBar]',
  host: { class: 'hbar' },
  imports: [RouterLink, IconComponent],
  template: `<div class="hlogo"><span class="hlg" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 19l9-5 9 5"/><path d="M12 14V5.5C10 4 7 3.6 4 4.2v7.6c3-.5 6 0 8 1.7"/><path d="M12 14V5.5c2-1.5 5-1.9 8-1.3v7.6c-3-.5-6 0-8 1.7"/></svg></span><div><small>{{ hello() }}</small><b>دفتري اليومي</b></div></div>
   <div class="hbtn"><button type="button" class="hib hth" aria-label="غيّر الوضع فاتح أو داكن" (click)="theme.next()">{{ themeIcon[theme.mode()] }}</button><a class="hib" routerLink="/guide" aria-label="الدليل"><svg appIcon="guide"></svg></a><a class="hib" routerLink="/stats" aria-label="الإحصائيات"><svg appIcon="stats"></svg></a></div>`,
})
export class HomeTopBarComponent {
  private readonly clock = inject(HomeClock);
  protected readonly theme = inject(ThemeService);
  protected readonly themeIcon = THEME_ICON;
  protected readonly hello = computed(() => greeting(this.clock.now()));
}

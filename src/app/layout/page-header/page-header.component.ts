import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CalendarService } from '../../core/state/calendar.service';
import { formatHijri } from '../../core/utils/date.utils';
import { RamadanStatusService } from '../../features/ramadan/data/ramadan-status.service';
import { DayScoreService } from '../../features/stats/data/day-score.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ScoreRingComponent } from '../../shared/components/score-ring/score-ring.component';
import { DAY_VIEWS, NavigationService, VIEW_NAMES } from '../navigation.service';
import { PageTabsComponent } from '../page-tabs/page-tabs.component';
import { PageTabsService } from '../page-tabs/page-tabs.service';

/**
 * The green header of every section: its icon and name, the day, the day's score and the dividers.
 * On daily pages the day switcher is inside it on wide screens and right under it on phones.
 */
@Component({
  selector: 'app-page-header',
  imports: [IconComponent, PageTabsComponent, RouterLink, ScoreRingComponent],
  host: { style: 'display:contents' },
  template: `
    <header class="phead">
      <div class="phrow">
        <a class="phback" routerLink="/home" aria-label="رجوع للرئيسية">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </a>
        <span class="phico"><svg [appIcon]="nav.view()"></svg></span>
        <div class="phtx">
          <h1>{{ title() }}</h1>
          <p>{{ date() }}<span> · {{ hijri() }}</span></p>
        </div>
        @if (ramadan.pill()) {
          <a class="phpill" routerLink="/ramadan">@if (ramadan.pillParts(); as p) {<span>{{ p.label }}</span> <b>{{ p.value }}</b>}</a>
        }
        @if (showDay()) {
          <div class="phday">
            <button type="button" aria-label="اليوم اللي قبله" (click)="cal.previousDay()">›</button>
            <button type="button" class="phtoday" [disabled]="cal.isToday()" (click)="cal.goToday()">{{ cal.isToday() ? 'النهارده' : 'ارجع للنهارده' }}</button>
            <button type="button" aria-label="اليوم اللي بعده" [disabled]="cal.isToday()" (click)="cal.nextDay()">‹</button>
          </div>
        }
        <div appScoreRing [score]="score()"></div>
      </div>
      <app-page-tabs />
    </header>
    @if (showDay()) {
      <div class="sday">
        <button type="button" class="sdb" aria-label="اليوم اللي قبله" (click)="cal.previousDay()">›</button>
        <button type="button" class="sdm" [attr.tabindex]="cal.isToday() ? -1 : null" (click)="cal.goToday()">
          <b>{{ cal.isToday() ? 'النهارده · ' : '' }}{{ date() }}</b>
          <small>{{ hijri() }}{{ cal.isToday() ? '' : ' · دوس ترجع للنهارده' }}</small>
        </button>
        <button type="button" class="sdb" aria-label="اليوم اللي بعده" [disabled]="cal.isToday()" (click)="cal.nextDay()">‹</button>
      </div>
    }
  `,
})
export class PageHeaderComponent {
  protected readonly cal = inject(CalendarService);
  protected readonly nav = inject(NavigationService);
  protected readonly ramadan = inject(RamadanStatusService);
  private readonly tabs = inject(PageTabsService);
  private readonly scores = inject(DayScoreService);

  protected readonly title = computed(() => VIEW_NAMES[this.nav.view()] ?? '');
  protected readonly showDay = computed(() => DAY_VIEWS.includes(this.nav.view()) && this.tabs.aboutDay());
  protected readonly score = computed(() => this.scores.score(this.cal.dayKey()));
  protected readonly date = computed(() =>
    this.cal.day().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  );
  protected readonly hijri = computed(() => formatHijri(this.cal.day()));
}

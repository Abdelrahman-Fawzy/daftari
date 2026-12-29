import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SettingsService } from '../../../core/settings/settings.service';
import { formatFullDay, formatHijri } from '../../../core/utils/date.utils';
import { ScoreRingComponent } from '../../../shared/components/score-ring/score-ring.component';
import { HomeClock } from '../data/home-clock';
import { HomeSummaryService } from '../data/home-summary.service';
import { NextPrayerReader } from '../data/next-prayer';
import { PrayerDayService } from '../../prayer/prayer.api';

/** Today's date, score ring, next prayer and the five prayers on one line. */
@Component({
  selector: 'section[appHomeHero]',
  host: { class: 'hhero' },
  imports: [RouterLink, ScoreRingComponent],
  template: `<div class="hh1"><div class="hdt"><small>النهارده</small><b>{{ date() }}</b><small class="hj">{{ hijri() }}</small></div><div appScoreRing [score]="summary.score()"></div></div>
   <a class="hnext" routerLink="/prayer"><span class="hnx"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>الصلاة الجاية: <b data-pnext>{{ next() }}</b></span></span>
     @if (settings.isSectionOn('prayer')) {
       <span class="hpl">@for (s of stops(); track s.id) {<span [class.ok]="s.done" [class.nx]="s.next"><i></i><b>{{ s.name }}</b><small>{{ s.time }}</small></span>}</span>
     }
   </a>`,
})
export class HomeHeroComponent {
  private readonly clock = inject(HomeClock);
  private readonly nextPrayer = inject(NextPrayerReader);
  private readonly prayers = inject(PrayerDayService);
  protected readonly settings = inject(SettingsService);
  protected readonly summary = inject(HomeSummaryService);

  protected readonly stops = computed(() => {
    const prayed = this.prayers.get(this.clock.todayKey()).p;
    return this.nextPrayer.stops(this.clock.now()).map((s) => ({ ...s, done: !!prayed?.[s.id] }));
  });

  protected readonly date = computed(() => formatFullDay(this.clock.now()));
  protected readonly hijri = computed(() => formatHijri(this.clock.now()));
  /** Old pNext() + inTxt(), refreshed every 30 s by HomeClock. */
  protected readonly next = computed(() => this.nextPrayer.text(this.clock.now()));
}

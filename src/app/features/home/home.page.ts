import { Component, inject } from '@angular/core';
import { HomeClock } from './data/home-clock';
import { HomeSummaryService } from './data/home-summary.service';
import { HomeHeroComponent } from './ui/home-hero.component';
import { HomeTilesComponent } from './ui/home-tiles.component';
import { HomeTopBarComponent } from './ui/home-top-bar.component';
import { QuickLogComponent } from './ui/quick-log.component';
import { StartCardComponent } from './ui/start-card.component';

/**
 * الرئيسية. Old: vHome (13-stats-v2.js). Always about today, like the old page.
 * The welcome screen for new users is shown by the app frame (old isNew() → vOnboard()).
 */
@Component({
  selector: 'app-home-page',
  host: { style: 'display:contents' },
  providers: [HomeClock, HomeSummaryService],
  imports: [HomeTopBarComponent, HomeHeroComponent, QuickLogComponent, HomeTilesComponent, StartCardComponent],
  template: `<div class="hm0">
  <div appHomeTopBar></div>
  <section appHomeHero></section>
  <div appQuickLog></div>
  <div appHomeTiles></div>
  @if (summary.startSteps().length) {<div class="hstart"><section appStartCard></section></div>}</div>`,
})
export class HomePage {
  protected readonly summary = inject(HomeSummaryService);
}

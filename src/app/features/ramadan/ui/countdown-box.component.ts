import { Component, inject } from '@angular/core';
import { RamadanClock } from '../data/ramadan-clock.service';
import { RAMADAN_HADITH } from '../domain/ramadan-text';

/**
 * Live countdown to imsak / iftar / end of suhoor, plus the iftar dua right after maghrib.
 * Old: rmCDBox (refreshed by rmTick every 20 s; here RamadanClock ticks).
 * display:contents so both parts stay direct items of the .rmtop grid.
 */
@Component({
  selector: 'app-rm-countdown',
  host: { style: 'display:contents' },
  template: `
    <div class="rmcd"><small class="rmcl">{{ c().lab }}</small><b class="rmct">{{ c().txt }}</b><small class="rmca">الساعة {{ c().at }}</small></div>
    @if (c().iftarNow) {
      <p class="rmdua"><small>دعاء الفطر</small>{{ iftarDua }}</p>
    }
  `,
})
export class RamadanCountdownComponent {
  protected readonly c = inject(RamadanClock).countdown;
  protected readonly iftarDua = RAMADAN_HADITH.iftar[0];
}

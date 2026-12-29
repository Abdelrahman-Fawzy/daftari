import { Component, computed, inject, input } from '@angular/core';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { RamadanStore } from '../data/ramadan.store';
import { RAMADAN_HADITH, ramadanYearLabel } from '../domain/ramadan-text';
import { RamadanCountdownComponent } from './countdown-box.component';
import { RamadanFastBoxComponent } from './fast-box.component';

/** Top card of the page in Ramadan: countdown + fasting of the shown day. Old: vRamadan (ram) */
@Component({
  selector: 'section[appRmDayCard]',
  host: { class: 'card rmc', style: 'grid-column:1/-1' },
  imports: [ArNumPipe, RamadanCountdownComponent, RamadanFastBoxComponent],
  template: `
    <h2>رمضان {{ year() }} <small>يوم {{ n() | arNum }} من {{ len() | arNum }}</small></h2>
    <div class="rmtop">
      @if (dayKey() === store.todayKey()) { <app-rm-countdown /> }
      <div appRmFastBox [dayKey]="dayKey()"></div>
    </div>
    <details class="jsrc"><summary>دعاء الفطر وفضل السحور</summary><p>{{ h.iftar[0] }}</p><small>{{ h.iftar[1] }}</small><p>{{ h.suhoor[0] }}</p><small>{{ h.suhoor[1] }}</small></details>
  `,
})
export class RamadanDayCardComponent {
  readonly dayKey = input.required<string>();
  protected readonly store = inject(RamadanStore);
  protected readonly h = RAMADAN_HADITH;
  protected readonly year = computed(() => ramadanYearLabel(this.store.info()!.y));
  protected readonly len = computed(() => this.store.info()!.len);
  protected readonly n = computed(() => this.store.dayNumber(this.dayKey()));
}

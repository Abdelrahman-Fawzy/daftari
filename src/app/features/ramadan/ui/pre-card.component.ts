import { Component, computed, inject } from '@angular/core';
import { formatDay, fromDayKey } from '../../../core/utils/date.utils';
import { RamadanStore } from '../data/ramadan.store';
import { RAMADAN_WORDS, countText, ramadanYearLabel } from '../domain/ramadan-text';
import { RamadanAdjustComponent } from './adjust-box.component';

/** Before Ramadan (or long after it): days to go. Old: first branch of vRamadan */
@Component({
  selector: 'section[appRmPreCard]',
  host: { class: 'card rmc', style: 'grid-column:1/-1' },
  imports: [RamadanAdjustComponent],
  template: `
    <h2>رمضان {{ year() }}</h2>
    <p class="rmbig">{{ toGoText() }}</p>
    <p class="note">{{ startText() }} اللهم بلّغنا رمضان.</p>
    <details appRmAdjust></details>
  `,
})
export class RamadanPreCardComponent {
  private readonly store = inject(RamadanStore);
  private readonly R = computed(() => this.store.info()!);

  protected readonly year = computed(() => ramadanYearLabel(this.R().y));
  protected readonly toGoText = computed(() => {
    const n = this.store.daysToRamadan();
    return n > 0 ? 'فاضل ' + countText(n, RAMADAN_WORDS.day) + ' على رمضان' : 'رمضان خلص';
  });
  protected readonly startText = computed(() =>
    this.R().toStart > 0 ? 'أول يوم ' + formatDay(fromDayKey(this.R().start)) + ' إن شاء الله، حسب تقويم أم القرى.' : '',
  );
}

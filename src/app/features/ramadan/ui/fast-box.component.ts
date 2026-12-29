import { Component, computed, inject, input } from '@angular/core';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { RamadanStore } from '../data/ramadan.store';

/** Fasted / broke the fast with an excuse. Old: rmFastBox(R, k) */
@Component({
  selector: 'div[appRmFastBox]',
  host: { class: 'rmfast' },
  imports: [ArNumPipe],
  template: `
    <b>{{ n() ? 'صيام يوم ' + (n() | arNum) + ' رمضان' : 'صيام اليوم ده' }}</b>
    <div class="seg" role="group" aria-label="الصيام">
      <button data-v="y" [attr.aria-pressed]="f() === 'y'" [class.on]="f() === 'y'" (click)="store.toggleFast(dayKey(), 'y')">صايم</button>
      <button data-v="x" [attr.aria-pressed]="f() === 'x'" [class.on]="f() === 'x'" (click)="store.toggleFast(dayKey(), 'x')">فاطر بعذر</button>
    </div>
    @if (f() === 'x') {
      <small class="note">اتحسب يوم قضاء عليك بعد رمضان.</small>
    }
  `,
})
export class RamadanFastBoxComponent {
  readonly dayKey = input.required<string>();
  protected readonly store = inject(RamadanStore);
  protected readonly f = computed(() => this.store.rd(this.dayKey()).f);
  protected readonly n = computed(() => this.store.dayNumber(this.dayKey()));
}

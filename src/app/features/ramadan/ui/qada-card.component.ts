import { Component, computed, inject } from '@angular/core';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { RamadanStore } from '../data/ramadan.store';
import { RAMADAN_WORDS, countText } from '../domain/ramadan-text';

/** After Ramadan: make-up fasts for the days broken with an excuse. Old: vRamadan (القضاء) */
@Component({
  selector: 'section[appRmQadaCard]',
  host: { class: 'card' },
  imports: [ArNumPipe],
  template: `
    @let Q = qada();
    <h2>القضاء <small>{{ Q.owed ? (Q.made | arNum) + ' من ' + (Q.owed | arNum) : '' }}</small></h2>
    @if (Q.owed) {
      <p class="rmbig">{{ Q.left ? 'فاضل عليك ' + count(Q.left, words.day) : 'خلصت القضاء، تقبّل الله' }}</p>
      @if (Q.left && store.todayKey() !== store.info()!.eid) {
        <button class="jb qlw" [class.on]="fasting()" [attr.aria-pressed]="fasting()" (click)="store.toggleFlag(store.todayKey(), 'qd')">{{ fasting() ? '✓ صايم قضاء النهارده' : 'صايم قضاء النهارده؟' }}</button>
      }
    } @else {
      <p class="note">مفيش أيام قضاء عليك من رمضان ده.</p>
    }
  `,
})
export class RamadanQadaCardComponent {
  protected readonly store = inject(RamadanStore);
  protected readonly words = RAMADAN_WORDS;
  protected readonly count = countText;
  protected readonly qada = computed(() => this.store.qada()!);
  protected readonly fasting = computed(() => !!this.store.rd(this.store.todayKey()).qd);
}

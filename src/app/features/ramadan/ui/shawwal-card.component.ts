import { Component, computed, inject } from '@angular/core';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { RamadanStore } from '../data/ramadan.store';
import { RAMADAN_WORDS, countText } from '../domain/ramadan-text';
import { RamadanHadithComponent } from './hadith.component';

/** After Ramadan: the six days of Shawwal. Old: vRamadan (after Ramadan) */
@Component({
  selector: 'section[appRmShawwalCard]',
  host: { class: 'card rmc' },
  imports: [ArNumPipe, RamadanHadithComponent],
  template: `
    @let S = shawwal();
    <h2>الست من شوال <small>{{ S.n | arNum }} من ٦</small></h2>
    <div class="rmsix">
      @for (i of six; track i) { <i [class.on]="i < S.n"></i> }
    </div>
    @if (!S.can) {
      <p class="note">شوال خلص.</p>
    } @else if (S.isEid) {
      <p class="note">النهارده يوم العيد، والصيام فيه حرام. كل سنة وانت طيب!</p>
    } @else {
      <button class="jb qlw" [class.on]="fasting()" [attr.aria-pressed]="fasting()" (click)="store.toggleFlag(store.todayKey(), 'sw')">{{ fasting() ? '✓ صايم النهارده من الست' : 'صايم النهارده من الست؟' }}</button>
      <p class="note">فاضل {{ count(daysLeft(), words.day) }} في شوال.</p>
    }
    <details appRmHadith="shawwal"></details>
  `,
})
export class RamadanShawwalCardComponent {
  protected readonly store = inject(RamadanStore);
  protected readonly words = RAMADAN_WORDS;
  protected readonly count = countText;
  protected readonly six = [0, 1, 2, 3, 4, 5];
  protected readonly shawwal = computed(() => this.store.shawwal()!);
  protected readonly fasting = computed(() => !!this.store.rd(this.store.todayKey()).sw);
  protected readonly daysLeft = computed(() => Math.max(0, 29 - this.store.info()!.shw));
}

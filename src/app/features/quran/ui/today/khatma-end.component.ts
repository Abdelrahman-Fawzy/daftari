import { Component, computed, inject, input } from '@angular/core';
import { arNum } from '../../../../core/utils/number.utils';
import { QuranService } from '../../data/quran.service';
import { WirdKind } from '../../domain/wird-schedule';

/**
 * Shown when no khatma is running: the last one was finished, or its days passed
 * with wirds left. The next one starts only from the button here.
 */
@Component({
  selector: 'div[appQuranKhatmaEnd]',
  template: `
    @if (state(); as K) {
      @if (K.ended) {
        <p class="qok">✓ ختمت ختمة {{ name() }} رقم {{ ar(K.n) }}، ربنا يتقبّل.</p>
        <p class="note">خد راحتك، الختمة الجديدة مش هتبدأ غير لما تدوس هنا، ومفيش أيام هتتحسب عليك.</p>
        <button class="btn" (click)="quran.startKhatma(kind())">ابدأ ختمة جديدة{{ K.doneToday ? ' من بكره' : '' }}</button>
      } @else {
        <p class="qtx">أيام ختمة {{ name() }} خلصت، وفاضلك {{ K.behind === 1 ? 'ورد واحد' : K.behind === 2 ? 'وردين' : ar(K.behind) + (K.behind > 10 ? ' ورد' : ' أوراد') }}. كمّل اللي فاتك عشان الختمة تتحسب، أو ابدأ ختمة جديدة.</p>
        <button class="btn ghost" (click)="quran.startKhatma(kind())">ابدأ ختمة جديدة</button>
      }
    }
  `,
})
export class QuranKhatmaEndComponent {
  readonly kind = input.required<WirdKind>({ alias: 'appQuranKhatmaEnd' });

  protected readonly quran = inject(QuranService);
  protected readonly ar = arNum;
  protected readonly name = computed(() => (this.kind() === 'review' ? 'المراجعة' : 'التلاوة'));
  protected readonly state = computed(() => this.quran.stoppedKhatma(this.kind()));
}

import { Component, computed, inject, input } from '@angular/core';
import { todayKey } from '../../../../core/utils/date.utils';
import { arNum } from '../../../../core/utils/number.utils';
import { QuranService } from '../../data/quran.service';
import { startLabel } from '../../domain/mushaf';
import { WirdKind } from '../../domain/wird-schedule';

/**
 * Shown when no khatma is running: the last one was finished, or its days passed
 * with wirds left. The next one starts only from the button here.
 * Also when the khatma is planned for a coming day.
 */
@Component({
  selector: 'div[appQuranKhatmaEnd]',
  template: `
    @if (state(); as K) {
      @if (K.ended) {
        <p class="qok">✓ ختمت ختمة {{ name() }} رقم {{ ar(K.n) }}، ربنا يتقبّل.</p>
        <p class="note">خد راحتك، الختمة الجديدة مش هتبدأ غير لما تدوس هنا، ومفيش أيام هتتحسب عليك.</p>
      } @else {
        <p class="qtx">أيام ختمة {{ name() }} خلصت، وفاضلك {{ K.behind === 1 ? 'ورد واحد' : K.behind === 2 ? 'وردين' : ar(K.behind) + (K.behind > 10 ? ' ورد' : ' أوراد') }}. كمّل اللي فاتك عشان الختمة تتحسب، أو ابدأ ختمة جديدة.</p>
      }
      <div class="cfg qstart"><label class="fld"><span>هتبدأ إمتى؟</span><input #from type="date" [value]="K.from" [min]="K.min" required></label><button class="btn" [class.ghost]="!K.ended" (click)="quran.startKhatma(kind(), from.value)">ابدأ ختمة جديدة</button></div>
    } @else if (planned(); as d) {
      <p class="qtx">ختمة {{ name() }} هتبدأ <b>{{ d }}</b>، ولحد وقتها مفيش أوراد هتتحسب عليك.</p>
      <button class="btn ghost" (click)="quran.startPlannedNow(kind())">ابدأها النهارده</button>
    }
  `,
})
export class QuranKhatmaEndComponent {
  readonly kind = input.required<WirdKind>({ alias: 'appQuranKhatmaEnd' });

  protected readonly quran = inject(QuranService);
  protected readonly ar = arNum;
  protected readonly name = computed(() => (this.kind() === 'review' ? 'المراجعة' : 'التلاوة'));
  protected readonly planned = computed(() => {
    const s = this.quran.plannedStart(this.kind());
    return s ? startLabel(s, todayKey()) : '';
  });
  protected readonly state = computed(() => this.quran.stoppedKhatma(this.kind()));
}

import { Component, computed, inject } from '@angular/core';
import { arNum } from '../../../../core/utils/number.utils';
import { QuranService } from '../../data/quran.service';
import { linesText } from '../../domain/mushaf';

/**
 * "توقّع الختم": when the current juz and the whole Quran will be memorized (old qrPredCard).
 * The page shows it only when QuranService.prediction() is not null (old returned '' otherwise).
 */
@Component({
  selector: 'section[appQuranPredictionCard]',
  host: { class: 'card' },
  template: `
    @let x = v()!;
    <h2>توقّع الختم <small>{{ x.real ? 'من سرعتك آخر ٣٠ يوم: ' + x.paceText + ' سطر في اليوم' : 'لو التزمت بوردك' }}</small></h2>
    <p class="note" style="margin-top:0">فاضلك {{ ar(x.pagesLeft) }} صفحة، ووردك {{ linesText(x.perDay) }} في اليوم.</p>
    @if (x.juz) {
      <p>الجزء اللي بتحفظه دلوقتي (<b>الجزء {{ ar(x.juz.j) }}</b>): هتخلصه حوالي <b>{{ x.juz.d.date }} <small>({{ x.juz.d.after }})</small></b>.</p>
    }
    <p><b>القرآن كله</b>: هتختمه حوالي <b>{{ x.all.date }} <small>({{ x.all.after }})</small></b>.</p>
    @if (x.faster) {
      <p class="note">لو خليت وردك {{ x.faster.amount }}، هتختم القرآن كله حوالي {{ x.faster.d.date }} <small>({{ x.faster.d.after }})</small>.</p>
    }
  `,
})
export class QuranPredictionCardComponent {
  private readonly quran = inject(QuranService);
  protected readonly ar = arNum;
  protected readonly linesText = linesText;

  protected readonly v = this.quran.prediction;
}

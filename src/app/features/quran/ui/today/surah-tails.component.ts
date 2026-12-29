import { Component, inject } from '@angular/core';
import { SURAH_NAMES } from '../../../../shared/data/quran.data';
import { QuranService } from '../../data/quran.service';
import { surahTailText } from '../../domain/mushaf';

/** Asks about the end of a surah that was marked with its juz while the surah's beginning was not. */
@Component({
  selector: 'div[appQuranSurahTails]',
  host: { style: 'display:contents' },
  template: `
    @for (t of quran.openTails(); track t.i) {
      <div class="qg qtail"><div class="qgh"><b>حافظ {{ text(t) }}؟</b></div><p class="qtx">السورة أولها في جزء مش معلّمه، وآخرها دخل مع الجزء اللي علّمته. لو مش حافظ {{ names[t.i] }}، شيلها عشان ماتجيلكش في المراجعة.</p><div class="chips"><button class="btn" (click)="quran.answerTail(t, false)">لأ، شيلها</button><button class="btn ghost" (click)="quran.answerTail(t, true)">آه، حافظها</button></div></div>
    }
  `,
})
export class QuranSurahTailsComponent {
  protected readonly quran = inject(QuranService);
  protected readonly names = SURAH_NAMES;
  protected readonly text = surahTailText;
}

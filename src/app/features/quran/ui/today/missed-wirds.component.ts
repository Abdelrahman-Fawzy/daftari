import { Component, inject, input } from '@angular/core';
import { fromDayKey } from '../../../../core/utils/date.utils';
import { QuranService } from '../../data/quran.service';
import { dayLabel } from '../../domain/mushaf';
import { Wird } from '../../domain/wird-schedule';

/**
 * Missed wirds with their two ways out: done on its day but not marked, or made up today
 * (replaces the old qrMissHtml and the tilawa's missed list).
 */
@Component({
  selector: 'div[appQuranMissedWirds]',
  template: `
    @for (w of wirds(); track w.day) {
      <div class="qmr qmr2">
        <p class="qtx"><b>ورد {{ label(w.day) }}</b>@if (w.previous) {{{ ' ' }}<small class="note">من الختمة اللي فاتت</small>}<br>{{ w.text }}</p>
        <div class="chips"><button class="btn ghost" (click)="quran.markWirdOn(w, true)">عملته في يومه ✓</button><button class="btn ghost" (click)="quran.markWirdOn(w, false)">عوّضته النهارده</button></div>
      </div>
    }
    <p class="note" style="margin-top:6px">«عملته في يومه» لو خلصته ونسيت تعلّمه، ونسبة اليوم ده بتتعدل. «عوّضته النهارده» لو لسه عامله دلوقتي.</p>
  `,
})
export class QuranMissedWirdsComponent {
  readonly wirds = input.required<Wird[]>({ alias: 'appQuranMissedWirds' });

  protected readonly quran = inject(QuranService);
  protected readonly label = (k: string) => dayLabel(fromDayKey(k));
}

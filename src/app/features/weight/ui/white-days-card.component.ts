import { Component, inject, input } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { FastingService } from '../data/fasting.service';
import { WHITE_DAYS_HADITH, WhiteDaysInfo } from '../domain/fasting';
import { FastSegmentComponent } from './fast-segment.component';

/**
 * "الأيام البيض" (old wbCard). Show it only on the days it has something to say:
 *   @if (fasting.whiteDays(k); as info) { <section appWhiteDaysCard [info]="info"></section> }
 */
@Component({
  selector: 'section[appWhiteDaysCard]',
  imports: [FastSegmentComponent],
  host: { class: 'card wbc' },
  template: `
    @switch (info().kind) {
      @case ('tomorrow') {
        @if (asTomorrow(); as i) {
          <h2>الأيام البيض <small>من بكرة</small></h2><p class="wbt">بكرة ١٣ {{ i.monthName }}، أول الأيام البيض. ناوي تصوم؟</p>
          <div appFastSegment [dayKey]="i.tomorrowKey" [on]="i.on" label="تصوم بكرة؟"></div>
          @if (fasting.showMealNote()) {<p class="note">لو صايم، خطة الأكل في قسم الوزن بتتقسم على الفطار والسحور لوحدها.</p>}
        }
      }
      @case ('tashreeq') {
        <h2>الأيام البيض <small>١٣ ذو الحجة</small></h2><p class="wbt">النهارده من أيام التشريق، والصيام فيه منهي عنه. تقدر تصوم ١٤ و١٥.</p>
      }
      @case ('day') {
        @if (asDay(); as i) {
          <h2>الأيام البيض <small>{{ ar(i.hDay) }} {{ i.monthName }} · صمت {{ ar(i.fasted) }} من {{ i.of }}</small></h2><p class="wbt">النهارده من الأيام البيض (١٣ و١٤ و١٥ من كل شهر هجري). هتصوم؟</p>
          <div appFastSegment [dayKey]="i.dayKey" [on]="i.on" [label]="i.label"></div>
          @if (fasting.showMealNote()) {<p class="note">لو صايم، خطة الأكل في قسم الوزن بتتقسم على الفطار والسحور لوحدها.</p>}
        }
      }
    }
    <details class="jsrc"><summary>الحديث</summary>
      @for (x of hadith; track $index) {<p>{{ x[0] }}</p><small>{{ x[1] }}</small>}
    </details>
  `,
})
export class WhiteDaysCardComponent {
  readonly info = input.required<WhiteDaysInfo>();
  protected readonly fasting = inject(FastingService);
  protected readonly ar = arNum;
  protected readonly hadith = WHITE_DAYS_HADITH;

  protected asTomorrow() {
    const i = this.info();
    return i.kind === 'tomorrow' ? i : null;
  }
  protected asDay() {
    const i = this.info();
    return i.kind === 'day' ? i : null;
  }
}

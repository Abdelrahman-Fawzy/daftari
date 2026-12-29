import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import { arNum } from '../../../../core/utils/number.utils';
import { SURAH_NAMES } from '../../../../shared/data/quran.data';

/** "من صفحة / لـ صفحة / من سورة / لـ سورة" fields pa, pb, sa, sb (old qrRangeFields). */
@Component({
  selector: 'app-quran-range-fields',
  host: { style: 'display:contents' },
  template: `
    <div class="cfg"><label class="fld"><span>{{ pre() }}من صفحة</span><input type="number" name="pa" min="1" max="604" inputmode="numeric"></label><label class="fld"><span>لـ صفحة</span><input type="number" name="pb" min="1" max="604" inputmode="numeric"></label></div>
    <div class="cfg"><label class="fld"><span>{{ pre() }}من سورة</span><select name="sa"><ng-container *ngTemplateOutlet="opts" /></select></label><label class="fld"><span>لـ سورة</span><select name="sb"><ng-container *ngTemplateOutlet="opts" /></select></label></div>
    <ng-template #opts><option value="">—</option>@for (n of names; track $index) {<option [value]="$index">{{ ar($index + 1) }}. {{ n }}</option>}</ng-template>
  `,
  imports: [NgTemplateOutlet],
})
export class QuranRangeFieldsComponent {
  readonly pre = input('');
  protected readonly names = SURAH_NAMES;
  protected readonly ar = arNum;
}

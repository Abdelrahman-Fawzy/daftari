import { Component, computed, inject } from '@angular/core';
import { arNum } from '../../../../core/utils/number.utils';
import { FormValues, QuranService } from '../../data/quran.service';
import { juzRange } from '../../domain/mushaf';
import { QuranUiState } from '../quran-ui.state';
import { QuranRangeFieldsComponent } from './range-fields.component';

/** "عدّل الأجزاء المحفوظة" (old qrJuzCard + the 'qrjuz' handler). */
@Component({
  selector: 'section[appQuranJuzEditCard]',
  imports: [QuranRangeFieldsComponent],
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    <details id="qrjz" [open]="ui.juzEditOpen()" (toggle)="ui.juzEditOpen.set($any($event.target).open)"><summary><h2 style="display:inline">عدّل الأجزاء المحفوظة</h2></summary>
    <p class="note">علّم الأجزاء اللي حافظها كاملة، وشيل العلامة من أي جزء علّمته بالغلط، وبعدين دوس «احفظ التعديل». الجزء اللي حافظ بعضه مكتوب تحته «بعضه»، ولو علّمته هيتحسب محفوظ كله.</p>
    <form (submit)="save($event)"><div class="qjch">@for (x of juz(); track x.j) {<label [class]="x.w === 'p' ? 'qjp' : ''"><input type="checkbox" name="j" [value]="x.j" [attr.data-w]="x.w" [checked]="x.w === 'f'"><span>{{ ar(x.j) }}@if (x.w === 'p') {<small>بعضه</small>}</span></label>}</div>
    <h3 class="sh3">أو من صفحة لصفحة، أو من سورة لسورة</h3><app-quran-range-fields />
    <label class="fld" style="max-width:320px"><span>الصفحات دي</span><select name="rs"><option value="2">حافظها</option><option value="0">مش حافظها (شيلها)</option></select></label>
    <div class="chips" style="margin-top:10px"><button class="btn">احفظ التعديل</button></div></form>
    </details>
  `,
})
export class QuranJuzEditCardComponent {
  private readonly quran = inject(QuranService);
  protected readonly ui = inject(QuranUiState);
  protected readonly ar = arNum;

  /** Each juz: 'f' fully memorized, 'p' partly, 'n' not at all. */
  protected readonly juz = computed(() => {
    const C = this.quran.index();
    return [...Array(30)].map((_, i) => {
      const j = i + 1, [a, b] = juzRange(j);
      let m = 0;
      for (let p = a; p <= b; p++) if (C.memSet.has(p)) m++;
      return { j, w: m === b - a + 1 ? 'f' : m ? 'p' : 'n' };
    });
  });

  protected save(e: Event): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement, v: FormValues = {};
    new FormData(form).forEach((val, k) => { if (k !== 'j') v[k] = String(val); });
    const boxes = [...form.querySelectorAll<HTMLInputElement>('[name=j]')].map(
      (x) => [+x.value, x.dataset['w'] || 'n', x.checked] as [number, string, boolean],
    );
    if (this.quran.editJuz(boxes, v)) {
      this.ui.juzEditOpen.set(false);
      // Like the old re-render: boxes show the saved state again.
      boxes.forEach(([j], i) => { form.querySelectorAll<HTMLInputElement>('[name=j]')[i].checked = this.juz()[j - 1].w === 'f'; });
    }
  }
}

import { Component, computed, inject } from '@angular/core';
import { fromDayKey, todayKey } from '../../../../core/utils/date.utils';
import { arNum } from '../../../../core/utils/number.utils';
import { MUSHAF_PAGES as QN, SURAH_NAMES } from '../../../../shared/data/quran.data';
import { QuranService } from '../../data/quran.service';
import { juzOf, pageSurahNames, shortDate, surahsOnPage } from '../../domain/mushaf';
import { RATING_NAMES } from '../../domain/quran.models';
import { isWeak } from '../../domain/review-plan';
import { QuranUiState } from '../quran-ui.state';

/** Details of the open page: state, rate now, note, mark juz/surah (old qrDetail). */
@Component({
  selector: 'div[appQuranPageDetail]',
  host: { class: 'qdet', id: 'qdet' },
  template: `
    @let x = v();
    <div class="qdh"><button class="btn ghost" aria-label="الصفحة اللي قبلها" (click)="ui.openPage.set(max1(x.p - 1))">‹</button><div><b>صفحة {{ ar(x.p) }}</b><small>{{ x.surahs }} · الجزء {{ ar(x.j) }}</small></div><button class="btn ghost" aria-label="الصفحة اللي بعدها" (click)="ui.openPage.set(minN(x.p + 1))">›</button></div>
    <p class="qtx">{{ x.info }}</p>
    <div class="seg" role="radiogroup" aria-label="حالة الصفحة">@for (n of stateNames; track $index) {<button role="radio" [attr.aria-checked]="x.st === $index" [class.on]="x.st === $index" (click)="quran.markPages([x.p], $index, today())">{{ n }}</button>}</div>
    @if (x.st === 2) {
      <div class="qgh"><b>راجعتها دلوقتي؟</b></div><div class="chips">@for (r of [1, 2, 3]; track r) {<button [class]="'btn ghost qrb r' + r" (click)="quran.rateNow(today(), x.p, r)">{{ names[r] }}</button>}</div>
    }
    <label class="fld" style="margin-top:12px"><span>ملاحظة (متشابهات، مواضع بتغلط فيها)</span><input type="text" maxlength="140" [value]="x.note" placeholder="مثلًا: متشابهة مع آية ١٢ في الأعراف" (change)="saveNote($event)"></label>
    <div class="chips" style="margin-top:10px"><button class="btn ghost" (click)="quran.markJuz(x.j)">علّم الجزء {{ ar(x.j) }} كله محفوظ</button>@for (i of x.surahIdx; track i) {<button class="btn ghost" (click)="quran.markSurah(i)">علّم سورة {{ surahNames[i] }} محفوظة</button>}</div>
  `,
})
export class QuranPageDetailComponent {
  protected readonly quran = inject(QuranService);
  protected readonly ui = inject(QuranUiState);
  protected readonly ar = arNum;
  protected readonly names = RATING_NAMES;
  protected readonly surahNames = SURAH_NAMES;
  protected readonly stateNames = ['لسه', 'بحفظها', 'محفوظة'];
  protected readonly today = todayKey;
  protected readonly max1 = (p: number) => Math.max(1, p);
  protected readonly minN = (p: number) => Math.min(QN, p);

  protected readonly v = computed(() => {
    const p = this.ui.openPage() || 1, o = this.quran.index().P[p] || null, tk = todayKey(), st = !o ? 0 : o.s || 0;
    let info = ['مش محفوظة', 'بحفظها', 'محفوظة'][st] + (isWeak(o) ? ' · محتاجة تثبيت' : '');
    if (o && o.l) info += ` · آخر مراجعة ${shortDate(fromDayKey(o.l))}`;
    if (o && o.due && st === 2) info += ` · الجاية ${o.due <= tk ? 'النهارده' : shortDate(fromDayKey(o.due))}`;
    if (o && (o.ok || o.bad || o.miss)) info += ` · متقنة ${arNum(o.ok || 0)} · غلطات ${arNum(o.bad || 0)} · نسيت ${arNum(o.miss || 0)}`;
    return { p, j: juzOf(p), st, info, note: (o && o.note) || '', surahs: pageSurahNames(p), surahIdx: surahsOnPage(p) };
  });

  protected saveNote(e: Event): void {
    this.quran.saveNote(this.v().p, (e.target as HTMLInputElement).value);
  }
}

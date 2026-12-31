import { Component, computed, inject } from '@angular/core';
import { fromDayKey, todayKey } from '../../../../core/utils/date.utils';
import { arNum, percent } from '../../../../core/utils/number.utils';
import { QuranService } from '../../data/quran.service';
import { daysText, shortDate, splitName, startLabel } from '../../domain/mushaf';
import { farList, khatmaState, reviewKhatmaLength, reviewKhatmaText } from '../../domain/review-plan';

/** "الختمات والدورات": review cycle, review khatma and tilawa khatma progress (old qrProgCard). */
@Component({
  selector: 'section[appQuranProgressCard]',
  host: { class: 'card' },
  template: `
    @let x = v();
    <h2>الختمات والدورات</h2>
    @if (x.cycle; as F) {
      <div class="rw"><div class="qgh"><b>دورة مراجعة المحفوظ</b><small>{{ ar(F.dn) }} من {{ ar(F.total) }} صفحة</small></div><div class="bar"><span [style.width.%]="percent(F.dn, F.total || 1)"></span></div><p class="note">خلصت {{ ar(F.fcn) }} {{ F.fcn === 1 ? 'دورة' : 'دورات' }} كاملة{{ F.last ? ' · آخرها ' + F.last : '' }}.</p></div>
    }
    @if (x.review; as K) {
      <div class="rw"><div class="qgh"><b>ختمة المراجعة</b><small>{{ K.desc }}</small></div><div class="bar"><span [style.width.%]="percent(K.pos, K.N)"></span></div><p class="note">{{ K.ended ? 'مفيش ختمة شغالة' : K.planned ? 'هتبدأ ' + K.planned : ar(K.pos) + ' من ' + ar(K.N) + ' أوراد' }} · ختمت {{ ar(K.n) }} {{ K.n === 1 ? 'ختمة' : 'ختمات' }}{{ K.last ? ' · آخرها ' + K.last : '' }}@if (K.behind) { · <span class="late">متأخر {{ ar(K.behind) }}</span>}</p></div>
    }
    @if (x.tilawa; as T) {
      <div class="rw"><div class="qgh"><b>ختمة التلاوة</b><small>كل {{ T.desc }}</small></div><div class="bar"><span [style.width.%]="percent(T.pos, T.N)" style="background:var(--goldfill)"></span></div><p class="note">{{ T.ended ? 'مفيش ختمة شغالة' : T.planned ? 'هتبدأ ' + T.planned : ar(T.pos) + ' من ' + ar(T.N) + ' أوراد' }} · ختمت {{ ar(T.n) }} {{ T.n === 1 ? 'ختمة' : 'ختمات' }}{{ T.last ? ' · آخرها ' + T.last : '' }}@if (T.behind) { · <span class="late">متأخر {{ ar(T.behind) }}</span>}</p></div>
    }
  `,
})
export class QuranProgressCardComponent {
  protected readonly quran = inject(QuranService);
  protected readonly ar = arNum;
  protected readonly percent = percent;

  protected readonly v = computed(() => {
    const c = this.quran.config()!, C = this.quran.index(), st = this.quran.status(), tk = todayKey();
    const lastOf = (h?: string[]) => (h && h.length ? shortDate(fromDayKey(h[h.length - 1])) : '');
    let cycle = null, review = null, tilawa = null;
    if (c.sys === 'tri' || c.sys === 'cycle') {
      const L = farList(C, c, tk);
      cycle = { dn: L.filter((p) => p <= (st.fpp || 0)).length, total: L.length, fcn: st.fcn || 0, last: lastOf(st.fch) };
    }
    if (c.sys === 'khatm') {
      const N = reviewKhatmaLength(C, c), K = khatmaState(st.kh, N, tk);
      review = { N, ended: K.ended, planned: K.planned ? startLabel(K.s, tk) : '', pos: K.pos, n: K.n, behind: K.behind, last: lastOf(K.h), desc: reviewKhatmaText(C, c) };
    }
    if (c.tl) {
      const T = khatmaState(st.t, c.td, tk);
      tilawa = { N: c.td, ended: T.ended, planned: T.planned ? startLabel(T.s, tk) : '', pos: T.pos, n: T.n, behind: T.behind, last: lastOf(T.h), desc: daysText(c.td) + ' · ' + splitName(c.td, c.tm) };
    }
    return { cycle, review, tilawa };
  });
}

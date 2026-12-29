import { Component, computed, inject, input } from '@angular/core';
import { arNum } from '../../../../core/utils/number.utils';
import { MUSHAF_PAGES as QN, SURAH_END_PAGE, SURAH_START_PAGE } from '../../../../shared/data/quran.data';
import { QuranService } from '../../data/quran.service';
import { juzRange } from '../../domain/mushaf';

/** "إنجازاتك" (old qrBadges(c, isK)). khatim = the review-only view. */
@Component({
  selector: 'section[appQuranBadgesCard]',
  host: { class: 'card' },
  template: `
    @let x = v();
    <h2>إنجازاتك@if (!khatim()) { <small>{{ ar(x.surahs) }} سورة · {{ ar(x.juz.length) }} جزء كامل</small>}</h2><div class="wbg">@for (b of x.badges; track $index) {<span [class]="b[1] ? 'on' : ''">{{ b[1] ? '★ ' : '' }}{{ b[0] }}</span>}</div>
    @if (!khatim() && x.juz.length) {
      <h3 class="sh3">أجزاء ختمت حفظها</h3><div class="wbg">@for (j of x.juz; track j) {<span class="on qgold">الجزء {{ ar(j) }}</span>}</div>
    }
    <p class="note">{{ khatim() ? '' : 'أطول سلسلة حفظ: ' + ar(x.best) + ' يوم · ' }}ختمات المراجعة: {{ ar(x.K + x.fcn) }} · ختمات التلاوة: {{ ar(x.T) }}</p>
  `,
})
export class QuranBadgesCardComponent {
  readonly khatim = input(false);
  private readonly quran = inject(QuranService);
  protected readonly ar = arNum;

  protected readonly v = computed(() => {
    const C = this.quran.index(), juz: number[] = [];
    for (let j = 1; j <= 30; j++) {
      const [a, b] = juzRange(j);
      let f = true;
      for (let p = a; p <= b; p++) if (!C.memSet.has(p)) { f = false; break; }
      if (f) juz.push(j);
    }
    let surahs = 0;
    for (let i = 0; i < 114; i++) {
      let f = true;
      for (let p = SURAH_START_PAGE[i]; p <= SURAH_END_PAGE[i]; p++) if (!C.memSet.has(p)) { f = false; break; }
      if (f) surahs++;
    }
    const st = this.quran.status(), K = st.kh?.n || 0, T = st.t?.n || 0, fcn = st.fcn || 0, m = C.mem.length;
    const best = this.khatim() ? 0 : this.quran.bestStreak();
    const badges: Array<[string, boolean]> = this.khatim()
      ? [['أول ختمة مراجعة', K >= 1], ['٣ ختمات مراجعة', K >= 3], ['١٠ ختمات مراجعة', K >= 10], ['٢٥ ختمة مراجعة', K >= 25], ['أول ختمة تلاوة', T >= 1], ['١٠ ختمات تلاوة', T >= 10]]
      : [['أول صفحة', m >= 1], ['أول سورة', surahs >= 1], ['أول جزء', juz.length >= 1], ['٥ أجزاء', juz.length >= 5], ['١٠ أجزاء', juz.length >= 10],
         ['نص القرآن', m >= 302], ['ختم الحفظ', m >= QN], ['أسبوع حفظ ورا بعض', best >= 7], ['شهر حفظ ورا بعض', best >= 30],
         ['أول ختمة مراجعة', K >= 1 || fcn >= 1], ['أول ختمة تلاوة', T >= 1], ['١٠ ختمات تلاوة', T >= 10]];
    return { juz, surahs, badges, best, K, T, fcn };
  });
}

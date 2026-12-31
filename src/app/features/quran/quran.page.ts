import { Component, computed, inject } from '@angular/core';
import { addDays, fromDayKey, toDayKey, todayKey } from '../../core/utils/date.utils';
import { arNum, arNum1 } from '../../core/utils/number.utils';
import { MUSHAF_PAGES as QN } from '../../shared/data/quran.data';
import { hideTabsUntil } from '../../layout/page-tabs/hide-tabs-until';
import { PageTabsService } from '../../layout/page-tabs/page-tabs.service';
import { QuranService } from './data/quran.service';
import { daysText, shortDate, startLabel } from './domain/mushaf';
import { REVIEW_SYSTEMS } from './domain/quran.models';
import { isWeak, khatmaState, reviewKhatmaLength, reviewKhatmaText } from './domain/review-plan';
import { QuranBadgesCardComponent } from './ui/cards/badges-card.component';
import { QuranChartCardComponent } from './ui/cards/chart-card.component';
import { QuranPredictionCardComponent } from './ui/cards/prediction-card.component';
import { QuranProgressCardComponent } from './ui/cards/progress-card.component';
import { QuranWirdScheduleCardComponent } from './ui/cards/wird-schedule-card.component';
import { QuranWeakPagesCardComponent } from './ui/cards/weak-pages-card.component';
import { QuranJuzEditCardComponent } from './ui/forms/juz-edit-card.component';
import { QuranSettingsFormComponent } from './ui/forms/settings-form.component';
import { QuranKpiComponent } from './ui/kpi.component';
import { QuranUiState } from './ui/quran-ui.state';
import { QuranTodayCardComponent } from './ui/today/quran-today-card.component';

/**
 * The Quran page (old vQuran): the setup form, or the memorizer's view, or the
 * review-only view for those who finished memorizing (old qrKhView).
 */
@Component({
  selector: 'app-quran-page',
  imports: [
    QuranKpiComponent, QuranTodayCardComponent, QuranWeakPagesCardComponent, QuranProgressCardComponent,
    QuranPredictionCardComponent, QuranChartCardComponent, QuranBadgesCardComponent, QuranJuzEditCardComponent,
    QuranSettingsFormComponent, QuranWirdScheduleCardComponent,
  ],
  host: { style: 'display:contents' },
  template: `
    <div class="mhead"><h2>القرآن</h2></div>
    @if (quran.config(); as c) {
      @let isKhatim = c.mode === 'khatim';
      <div class="grid">
        @switch (tabs.current()) {
          @case ('progress') {
            @if (isKhatim) {
              <!-- old qrKhView -->
              @let K = khatim();
              <section class="card" style="grid-column:1/-1"><h2>مراجعتك <small>{{ K.desc }}</small></h2><div class="kpis">
            @if (c.sys === 'srs') {
              <div appQuranKpi label="ميعادها النهارده" [value]="ar(K.due)" unit=" صفحة" [sub]="K.due ? 'أقصى حد ' + ar(c.cap) + ' في اليوم' : 'مفيش متأخر'"></div>
            } @else {
            <div appQuranKpi label="الختمة الحالية" [value]="K.ended ? '—' : ar(K.pos)" [unit]="K.ended ? '' : ' من ' + ar(K.N) + ' أوراد'" [sub]="K.ended ? 'مفيش ختمة شغالة' : K.planned ? 'هتبدأ ' + K.planned : K.behind ? 'متأخر ' + ar(K.behind) : 'ماشي في ميعادك'" [late]="!!K.behind"></div>
            }
            <div appQuranKpi label="ختمات المراجعة" [value]="ar(K.done)" [sub]="K.last ? 'آخرها ' + K.last : 'لسه في أول ختمة'"></div>
            <div appQuranKpi label="محتاجة تثبيت" [value]="ar(weak())" unit=" صفحة" [sub]="weak() ? 'شوف القايمة تحت' : 'كله تمام'"></div>
            <div appQuranKpi label="راجعت" [value]="ar(K.reviewedDays)" unit=" يوم" sub="من آخر ٣٠ يوم"></div>
            @if (c.tl) {
              <div appQuranKpi label="ختمات التلاوة" [value]="ar(quran.status().t?.n || 0)" [sub]="'كل ' + daysText(c.td)"></div>
            }
          </div></section>
            } @else {
              @let H = hifz();
              <section class="card" style="grid-column:1/-1"><h2>محفوظك <small>مصحف المدينة · ٦٠٤ صفحة</small></h2><div class="kpis">
            <div appQuranKpi label="محفوظ" [value]="ar(H.m)" unit=" صفحة" [sub]="H.juzApprox + ' جزء تقريبًا'"></div>
            <div appQuranKpi label="من المصحف" [value]="ar(H.percent) + '٪'" [sub]="'فاضل ' + ar(H.left) + ' صفحة'"></div>
            <div appQuranKpi label="محتاجة تثبيت" [value]="ar(weak())" unit=" صفحة" [sub]="weak() ? 'شوف القايمة تحت' : 'كله تمام'"></div>
            <div appQuranKpi label="سلسلة الحفظ" [value]="ar(H.streak)" unit=" يوم" [sub]="'أطولها ' + ar(H.best)"></div>
            <div appQuranKpi label="ختمات المراجعة" [value]="ar(H.khatmas)" [sub]="systems[c.sys][0]"></div>
            @if (c.tl) {
              <div appQuranKpi label="ختمات التلاوة" [value]="ar(quran.status().t?.n || 0)" [sub]="'كل ' + daysText(c.td)"></div>
            }
          </div><div class="chips" style="margin-top:10px"><button class="btn ghost" (click)="openJuzEdit()">عدّل الأجزاء المحفوظة</button></div></section>
            }
            <section appQuranWeakPagesCard></section>
            @if (!isKhatim || c.sys === 'khatm' || c.tl) {
              <section appQuranProgressCard></section>
            }
            @if (!isKhatim && quran.prediction()) {
              <section appQuranPredictionCard></section>
            }
            <section appQuranChartCard [khatim]="isKhatim"></section>
            <section appQuranBadgesCard [khatim]="isKhatim"></section>
          }
          @case ('settings') {
            <section class="card" style="grid-column:1/-1"><h2>{{ isKhatim ? 'الإعدادات' : 'الإعدادات ونظام المراجعة' }}</h2><form appQuranSettingsForm [config]="c" (saved)="tabs.select('day')"></form></section>
            @if (!isKhatim) {
              <section appQuranJuzEditCard></section>
              <section class="card" style="grid-column:1/-1"><h2>علّم صفحات محفوظة مرة واحدة</h2><form class="cfg" (submit)="bulk($event)"><label class="fld"><span>من صفحة</span><input type="number" name="pa" min="1" max="604" required inputmode="numeric"></label><label class="fld"><span>لـ صفحة</span><input type="number" name="pb" min="1" max="604" required inputmode="numeric"></label><label class="fld"><span>الحالة</span><select name="s"><option value="2">محفوظة</option><option value="1">بحفظها</option><option value="0">مش محفوظة</option></select></label><button class="btn ghost" style="align-self:end">علّمها</button></form></section>
            }
          }
          @default {
            <section appQuranTodayCard [dayKey]="today" [full]="true"></section>
            <section appQuranWirdScheduleCard></section>
          }
        }
      </div>
    } @else {
      <div class="grid"><section class="card" style="grid-column:1/-1"><h2>ابدأ رحلتك مع القرآن <small>حفظ ومراجعة وختمات</small></h2><p class="note" style="margin-top:0">قولّي عايز تحفظ ولا إنت خاتم وعايز تراجع، وإختار النظام اللي يناسبك. الدفتر هيطلعلك كل يوم وردك جاهز.</p><form appQuranSettingsForm [setup]="true"></form></section></div>
    }
  `,
})
export class QuranPage {
  protected readonly tabs = inject(PageTabsService);
  protected readonly quran = inject(QuranService);
  protected readonly ui = inject(QuranUiState);
  protected readonly ar = arNum;
  protected readonly daysText = daysText;
  protected readonly systems = REVIEW_SYSTEMS;
  protected readonly today = todayKey();

  constructor() {
    hideTabsUntil(() => !!this.quran.config());
  }

  /** Memorized pages that need fixing. */
  protected readonly weak = computed(() => {
    const C = this.quran.index();
    return C.mem.filter((p) => isWeak(C.P[p])).length;
  });

  /** Memorizer's numbers (old vQuran kpis). */
  protected readonly hifz = computed(() => {
    const m = this.quran.index().mem.length, st = this.quran.status();
    return {
      m, juzApprox: arNum1(Math.round((m / 20.13) * 10) / 10), percent: Math.round((m / QN) * 100), left: QN - m,
      streak: this.quran.streak(), best: this.quran.bestStreak(), khatmas: (st.kh?.n || 0) + (st.fcn || 0),
    };
  });

  /** Review-only numbers (old qrKhView kpis). */
  protected readonly khatim = computed(() => {
    const c = this.quran.config()!, C = this.quran.index(), st = this.quran.status(), N = reviewKhatmaLength(C, c);
    const K = khatmaState(st.kh, N, todayKey());
    let reviewedDays = 0;
    for (let i = 0; i < 30; i++) {
      const q = this.quran.repo.day(toDayKey(addDays(new Date(), -i)));
      if (q.rv && Object.keys(q.rv).length) reviewedDays++;
    }
    return {
      N, ended: !!K.ended, planned: K.planned ? startLabel(K.s, todayKey()) : '', pos: K.pos, behind: K.behind, done: K.n + (st.fcn || 0), desc: reviewKhatmaText(C, c), reviewedDays,
      due: C.mem.filter((p) => (C.P[p].due || '') <= todayKey()).length,
      last: K.h.length ? shortDate(fromDayKey(K.h[K.h.length - 1])) : '',
    };
  });

  /** Old 'qrjzgo' */
  protected openJuzEdit(): void {
    this.tabs.select('settings');
    this.ui.juzEditOpen.set(true);
    setTimeout(() => document.getElementById('qrjz')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  /** Old 'qrbulk' */
  protected bulk(e: Event): void {
    e.preventDefault();
    const v: Record<string, string> = {};
    new FormData(e.target as HTMLFormElement).forEach((val, k) => (v[k] = String(val)));
    this.quran.bulkMark(v);
  }
}

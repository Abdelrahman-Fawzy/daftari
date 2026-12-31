import { Component, computed, inject, input } from '@angular/core';
import { PageTabsService } from '../../../../layout/page-tabs/page-tabs.service';
import { RouterLink } from '@angular/router';
import { todayKey } from '../../../../core/utils/date.utils';
import { arNum } from '../../../../core/utils/number.utils';
import { LINES_PER_PAGE as QL } from '../../../../shared/data/quran.data';
import { QuranService } from '../../data/quran.service';
import { linesText, pageSurahNames } from '../../domain/mushaf';
import { reviewKhatmaText } from '../../domain/review-plan';
import { QuranUiState } from '../quran-ui.state';
import { QuranKhatmaEndComponent } from './khatma-end.component';
import { QuranMissedWirdsComponent } from './missed-wirds.component';
import { QuranReviewGroupComponent } from './review-group.component';
import { QuranSurahTailsComponent } from './surah-tails.component';
import { QuranTilawaGroupComponent } from './tilawa-group.component';

/**
 * The day's Quran card: new memorization, review groups, prayer review, tilawa wird
 * (old qrTodayCard(k, full)). On home: <section appQuranTodayCard [dayKey]="k"></section>
 * (only when quran is set up). On the Quran page full = true ("ورد النهارده" + extra inputs).
 */
@Component({
  selector: 'section[appQuranTodayCard]',
  imports: [RouterLink, QuranReviewGroupComponent, QuranTilawaGroupComponent, QuranMissedWirdsComponent, QuranKhatmaEndComponent, QuranSurahTailsComponent],
  host: { class: 'card qtd', '[attr.style]': 'full() ? null : "grid-column:1/-1"' },
  template: `
    @let c = quran.config()!;
    @let q = day();
    <h2>{{ full() ? 'ورد النهارده' : 'القرآن' }} <small>{{ headerNote() }}</small></h2>
    @if (!isToday()) {
      <p class="note" style="margin-top:0">{{ pastSummary() }}</p>
    } @else {
      @let NP = newPlan();
      <div appQuranSurahTails></div>
      <!-- new memorization -->
      @if (q.rn && !q.nw && NP) {
        <div class="qg qrest"><div class="qgh"><b>الجديد</b><small>استراحة النهارده</small></div><p class="qtx">مفيش حفظ جديد النهارده، وبكره نكمل من نفس المكان. استغل الوقت في تثبيت اللي حفظته.</p><div class="chips"><button class="btn ghost" (click)="quran.toggleRest('n')">رجّع حفظ النهارده</button></div></div>
      } @else if (NP || q.nw) {
        <div class="qg" [class.dn]="(q.nw || 0) >= c.amt">
          <div class="qgh"><b>الجديد</b><small>{{ q.nw ? 'حفظت ' + linesText(q.nw) + ' النهارده' : linesText(c.amt) }}</small></div>
          @if (NP) {
            <p class="qtx">@for (s of NP.segs; track $index) {@if (!$first) {<br>}صفحة {{ ar(s.p) }} ({{ surahs(s.p) }}): {{ segText(s.a, s.b) }}}</p>
          }
          <div class="chips">
            @if (NP) {
              <button class="btn" [class.ghost]="(q.nw || 0) >= c.amt" (click)="quran.learn(dayKey(), NP.lines)">{{ (q.nw || 0) >= c.amt ? 'حفظت كمان ورد' : 'حفظته ✓' }}</button>
            }
            @if (NP && !q.nw) {
              <button class="btn ghost" (click)="quran.toggleRest('n')">استراحة من الحفظ النهارده</button>
            }
            @if (full()) {
              <form class="qrow" (submit)="learnOther($event)"><input type="number" name="n" min="1" max="600" inputmode="numeric" placeholder="عدد السطور" aria-label="حفظت كام سطر"><button class="btn ghost">سجّل كمية تانية</button></form>
            }
          </div>
        </div>
      }

      <!-- review -->
      @if (q.rr && !anyDone() && anyGroup()) {
        <div class="qg qrest"><div class="qgh"><b>المراجعة</b><small>استراحة النهارده</small></div><p class="qtx">مفيش مراجعة النهارده، والورد هيستناك بكره من غير ما يتحسب عليك تأخير.</p><div class="chips"><button class="btn ghost" (click)="quran.toggleRest('r')">رجّع مراجعة النهارده</button></div></div>
      } @else {
        @for (g of groups(); track g.id) {
          @if (g.pages.length || g.done) {
            <div [appQuranReviewGroup]="g" [day]="q" [dayKey]="dayKey()"></div>
          }
        }
        @if (anyGroup() && !anyDone()) {
          <div class="chips qrst"><button class="btn ghost" (click)="quran.toggleRest('r')">استراحة من المراجعة النهارده</button></div>
        }
      }
      @if (stopped() || planned()) {
        <div class="qg"><div class="qgh"><b>ختمة المراجعة</b><small>{{ planned() ? 'لسه مبدأتش' : 'مفيش ختمة شغالة' }}</small></div><div appQuranKhatmaEnd="review"></div></div>
      }
      @if (missedReview().length) {
        <div class="qg qmiss"><div class="qgh"><b>أوراد مراجعة فاتتك</b><small>{{ missedReview().length === 1 ? 'ورد واحد' : ar(missedReview().length) + ' أوراد' }}</small></div>@if (full()) {<button class="btn ghost" (click)="ui.showSchedule('review')">شوفها في جدول الأوراد</button>} @else {<div [appQuranMissedWirds]="missedReview()"></div>}</div>
      }
      @if (!groups().length && !stopped() && !planned() && !NP && !q.nw) {
        <p class="note">لسه مفيش محفوظ تراجعه. ابدأ بالجديد أو علّم اللي إنت حافظه من <a routerLink="/quran" (click)="tabs.select('settings')">إعدادات القرآن</a>.</p>
      }

      <!-- review in a nafl prayer -->
      @if (prayerPages().length && quran.nafl().length && !q.rr) {
        <div class="qg qpr"><div class="qgh"><b>راجع في صلاتك</b><small>اقرأ {{ prayerPages().length > 1 ? 'صفحتي' : 'صفحة' }} {{ prayerPagesText() }} في النافلة</small></div><div class="chips">@for (n of quran.nafl(); track n[0]) {<button class="btn ghost" (click)="quran.reviewInPrayer(dayKey(), n[0], prayerPages())">قريتهم في <span data-u>{{ n[1] }}</span></button>}</div></div>
      }

      @if (c.tl) {
        <div [appQuranTilawaGroup]="dayKey()" [full]="full()"></div>
      }
    }
  `,
})
export class QuranTodayCardComponent {
  protected readonly tabs = inject(PageTabsService);
  readonly dayKey = input.required<string>();
  readonly full = input(false);

  protected readonly quran = inject(QuranService);
  protected readonly ui = inject(QuranUiState);
  protected readonly ar = arNum;
  protected readonly linesText = linesText;
  protected readonly surahs = pageSurahNames;

  protected readonly isToday = computed(() => this.dayKey() === todayKey());
  protected readonly day = computed(() => {
    this.quran.index(); // re-read when anything is saved
    return this.quran.repo.day(this.dayKey());
  });
  protected readonly groups = computed(() => this.quran.groups(this.dayKey()));
  /** No review khatma is running. */
  protected readonly stopped = computed(() => !!this.quran.stoppedKhatma('review'));
  /** The review khatma starts on a coming day. */
  protected readonly planned = computed(() => !!this.quran.plannedStart('review'));
  protected readonly newPlan = computed(() => this.quran.newPlan());
  protected readonly anyGroup = computed(() => this.groups().some((g) => g.pages.length || g.done));
  protected readonly anyDone = computed(() => this.groups().some((g) => g.done));

  protected readonly headerNote = computed(() => {
    const c = this.quran.config()!, C = this.quran.index();
    if (c.mode === 'khatim') return reviewKhatmaText(C, c);
    const st = this.quran.streak();
    return arNum(C.mem.length) + ' صفحة محفوظة' + (st ? ' · سلسلة حفظ ' + arNum(st) + ' يوم' : '');
  });

  /** A past day: just what was done. */
  protected readonly pastSummary = computed(() => {
    const q = this.day();
    let s = '';
    if (q.nw) s += `حفظت ${linesText(q.nw)}. `;
    if (q.rv) s += `راجعت ${arNum(Object.keys(q.rv).length)} صفحة. `;
    if (q.td) s += 'خلصت ورد التلاوة.';
    if (!q.nw && !q.rv && !q.td) s += 'مفيش حاجة متسجّلة في اليوم ده.';
    return s;
  });

  /** Missed review wirds of this khatma and of the one before it. */
  protected readonly missedReview = computed(() => this.quran.schedule('review')?.missed ?? []);

  /** Up to two pages still to review, suggested for a nafl prayer. */
  protected readonly prayerPages = computed(() => {
    const rv = this.day().rv || {};
    return this.groups().filter((g) => !g.done).flatMap((g) => g.pages).filter((p) => !rv[p]).slice(0, 2);
  });
  protected readonly prayerPagesText = computed(() => this.prayerPages().map((p) => arNum(p)).join(' و'));

  protected segText(a: number, b: number): string {
    return a === 1 && b === QL ? 'كلها' : a === b ? `السطر ${arNum(a)}` : `السطور ${arNum(a)}–${arNum(b)}`;
  }

  /** "سجّل كمية تانية" (old 'qrnew') */
  protected learnOther(e: Event): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    this.quran.learnLines(parseInt(String(new FormData(form).get('n'))));
    form.reset();
  }
}

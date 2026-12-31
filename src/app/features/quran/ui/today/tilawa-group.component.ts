import { Component, computed, inject, input } from '@angular/core';
import { arNum, percent } from '../../../../core/utils/number.utils';
import { QuranService } from '../../data/quran.service';
import { daysText, divideKhatma, rangeJuzName, rangeSurahNames, splitOverPrayers } from '../../domain/mushaf';
import { khatmaState } from '../../domain/review-plan';
import { QuranUiState } from '../quran-ui.state';
import { QuranKhatmaEndComponent } from './khatma-end.component';
import { QuranMissedWirdsComponent } from './missed-wirds.component';

/** "ورد التلاوة" in the day card: today's tilawa wird and the missed ones (part of old qrTodayCard). */
@Component({
  selector: 'div[appQuranTilawaGroup]',
  imports: [QuranKhatmaEndComponent, QuranMissedWirdsComponent],
  host: { class: 'qg', '[class.dn]': 'v().dn' },
  template: `
    @let x = v();
    <div class="qgh"><b>ورد التلاوة</b><small>ختمة كل {{ daysText(x.N) }} · {{ x.stopped ? 'مفيش ختمة شغالة' : x.T.planned ? 'لسه مبدأتش' : x.T.wait ? 'الختمة الجاية تبدأ بكره' : 'ورد ' + ar(x.T.i + 1) + ' من ' + ar(x.N) }}</small></div>
    @if (x.stopped || x.T.planned) {
      <div appQuranKhatmaEnd="tilawa"></div>
    } @else if (x.T.wait) {
      <p class="qok">✓ ختمت النهارده، ربنا يتقبّل. الختمة الجاية تبدأ بكره.</p>
    } @else {
      @if (x.dn) {
        <p class="qok">✓ خلصت ورد النهارده</p>
      }
      <p class="qtx">من صفحة {{ ar(x.a) }} لـ {{ ar(x.b) }} · {{ x.surahs }} · {{ x.juz }}</p>
      @if (!x.dn && x.pg >= x.a && x.pg < x.b) {
        <div class="bar" style="margin:6px 0"><span [style.width.%]="percent(x.pg - x.a + 1, x.b - x.a + 1)"></span></div>
      }
      @if (x.split && !x.dn) {
        <div class="qsp">@for (s of x.split; track $index) {<span><small>{{ s[0] }}</small>{{ ar(s[1]) }}{{ s[2] > s[1] ? '–' + ar(s[2]) : '' }}</span>}</div>
      }
      @if (!x.dn) {
        <div class="chips">
          <button class="btn" (click)="quran.tilawa(today())">خلصته ✓</button>
          @if (full()) {
            <label class="qrow"><span class="note" style="margin:0">وقفت عند صفحة</span><input type="number" [min]="x.a" [max]="x.b" inputmode="numeric"
              [value]="x.pg >= x.a && x.pg <= x.b ? x.pg : ''" aria-label="وقفت عند صفحة" (change)="stoppedAt($event)"></label>
          }
        </div>
      }
    }
    @if (missed().length) {
      <div class="qmiss2">
        <p class="qtx late">{{ missed().length === 1 ? 'فاتك ورد واحد:' : 'فاتك ' + ar(missed().length) + ' أوراد:' }}</p>
        @if (full()) {
          <button class="btn ghost" (click)="ui.showSchedule('tilawa')">{{ missed().length === 1 ? 'شوفه' : 'شوفهم' }} في جدول الأوراد</button>
        } @else {
          <div [appQuranMissedWirds]="missed()"></div>
        }
      </div>
    }
  `,
})
export class QuranTilawaGroupComponent {
  /** The day shown (always today when this group is shown). */
  readonly dayKey = input.required<string>({ alias: 'appQuranTilawaGroup' });
  /** On the Quran page: also "وقفت عند صفحة". */
  readonly full = input(false);

  protected readonly quran = inject(QuranService);
  protected readonly ui = inject(QuranUiState);
  protected readonly ar = arNum;
  protected readonly percent = percent;
  protected readonly daysText = daysText;
  protected readonly today = this.dayKey;

  protected readonly v = computed(() => {
    const c = this.quran.config()!, k = this.dayKey(), N = c.td, D = divideKhatma(N, c.tm);
    const t = this.quran.status().t, T = khatmaState(t, N, k), dn = !T.planned && !T.ended && !!(T.wait || T.today);
    const [a, b] = D[T.wait || T.over ? 0 : T.i], pg = (t || {}).pg || 0;
    return {
      N, T, stopped: !!(T.ended || T.over), dn, a, b, pg,
      surahs: rangeSurahNames(a, b),
      juz: rangeJuzName(a, b),
      split: splitOverPrayers(a, b),
    };
  });

  /** Missed wirds of this khatma and of the one before it. */
  protected readonly missed = computed(() => this.quran.schedule('tilawa')?.missed ?? []);

  protected stoppedAt(e: Event): void {
    const v = parseInt((e.target as HTMLInputElement).value);
    if (v > 0) this.quran.tilawa(this.dayKey(), v);
  }
}

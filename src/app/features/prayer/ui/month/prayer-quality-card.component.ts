import { Component, computed, input } from '@angular/core';
import { percent } from '../../../../core/utils/number.utils';
import { ArNumPipe } from '../../../../shared/pipes/ar-num.pipe';
import { PrayerQuality, sumOf } from '../../domain/prayer-month.stats';
import { ZeroBadgeDirective } from '../../../../shared/directives/zero-badge.directive';

/** Old: "جودة الصلاة" card of vPrayerExtra: on time, azkar and takbeer this month. */
@Component({
  selector: 'section[appPrayerQualityCard]',
  host: { class: 'card' },
  imports: [ZeroBadgeDirective, ArNumPipe],
  template: `
    <h2>جودة الصلاة <small>الشهر ده</small></h2>
    <div class="kpis">
      <div><small>في وقتها</small><span class="big">{{ S('tmS') ? (pc(S('onT'), S('tmS')) | arNum) + '٪' : '—' }}</span><br><small>{{ S('tmS') ? 'أول الوقت ' + (pc(S('ea'), S('tmS')) | arNum) + '٪' : 'علّم الوقت تحت كل صلاة' }}</small></div>
      <div><small>أذكار بعد الصلاة</small><span class="big">{{ S('pr') ? (pc(S('az'), S('pr')) | arNum) + '٪' : '—' }}</span></div>
      <div><small>تكبيرة الإحرام</small><span class="big">{{ S('mq') ? (pc(S('tk'), S('mq')) | arNum) + '٪' : '—' }}</span><br><small>من صلوات المسجد</small></div>
    </div>
    @for (x of stats(); track x.p) {
      <div class="srow"><span>{{ x.n }}<small>{{ x.tmS ? 'في وقتها ' + (pc(x.onT, x.tmS) | arNum) + '٪ · ' : '' }}أذكار {{ pc(x.az, x.pr) | arNum }}٪{{ x.kh ? ' · خشوع ' + stars(x.kh) : '' }}</small></span><div class="bar"><span [style.width.%]="pc(x.onT, x.tmS || 1)"></span></div><b>{{ x.tmS ? (pc(x.onT, x.tmS) | arNum) + '٪' : '—' }}</b></div>
    }
  `,
})
export class PrayerQualityCardComponent {
  readonly stats = input.required<PrayerQuality[]>();
  protected readonly pc = percent;
  private readonly sums = computed(() => {
    const st = this.stats();
    return { tmS: sumOf(st, 'tmS'), onT: sumOf(st, 'onT'), ea: sumOf(st, 'ea'), pr: sumOf(st, 'pr'), az: sumOf(st, 'az'), mq: sumOf(st, 'mq'), tk: sumOf(st, 'tk') };
  });

  protected S(f: 'tmS' | 'onT' | 'ea' | 'pr' | 'az' | 'mq' | 'tk'): number {
    return this.sums()[f];
  }

  protected stars(kh: number): string {
    return '★'.repeat(Math.round(kh));
  }
}

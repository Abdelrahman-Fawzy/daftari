import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { CalendarService } from '../../../core/state/calendar.service';
import { formatDay, fromDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { RamadanStore } from '../data/ramadan.store';
import { QIYAM_LEVELS } from '../domain/ramadan-text';
import { RamadanHadithComponent } from './hadith.component';

/** "العشر الأواخر": pick a night 21..30 and tick what was done in it. Old: vRamadan (last ten) */
@Component({
  selector: 'section[appRmLastTenCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  imports: [ArNumPipe, RamadanHadithComponent],
  template: `
    <h2>العشر الأواخر <small>تحرّوا ليلة القدر في الوتر</small></h2>
    <div class="rmten-g">
      @for (x of tenNights(); track x.i) {
        <button [class]="x.cls" [attr.aria-pressed]="x.i === selected()" (click)="store.selectedNight.set(x.i)"><b>{{ x.i | arNum }}</b><small>{{ x.marks }}</small></button>
      }
    </div>
    <div class="rmtn"><h3 class="sh3">ليلة {{ selected() | arNum }}{{ selected() % 2 ? ' (وترية)' : '' }} <small>{{ eveDate() }} بعد المغرب</small></h3>
      @if (night().fut) {
        <p class="note">لسه ما جاتش.</p>
      } @else {
        @let sr = store.rd(night().e);
        @let sq = night().g;
        <div class="jxs rmtx">
          <div class="jx"><button [class.on]="sq.p" [attr.aria-pressed]="sq.p" (click)="openQiyam(night().e)"><span><b>قيام الليل</b><small>{{ qiyamText() }}</small></span></button></div>
          <div class="jx"><button [class.on]="sr.lq" [attr.aria-pressed]="!!sr.lq" (click)="store.toggleFlag(night().e, 'lq')"><span><b>دعاء ليلة القدر</b><small>اللهم إنك عفوٌّ تحب العفو فاعفُ عني</small></span></button></div>
          <div class="jx"><button [class.on]="sr.it" [attr.aria-pressed]="!!sr.it" (click)="store.toggleFlag(night().e, 'it')"><span><b>اعتكاف</b><small>في المسجد</small></span></button></div>
          <div class="jx"><button [class.on]="(sr.sd || 0) > 0" [attr.aria-pressed]="(sr.sd || 0) > 0" (click)="scrollToCharity()"><span><b>صدقة الليلة</b><small>{{ (sr.sd || 0) > 0 ? (sr.sd! | arNum) + ' جنيه' : 'سجّلها في كارت الخير' }}</small></span></button></div>
        </div>
      }
    </div>
    <details appRmHadith="witr"></details><details appRmHadith="afw"></details><details appRmHadith="qadr"></details>
  `,
})
export class RamadanLastTenCardComponent {
  /** The day shown on the page (kk in the old code). */
  readonly dayKey = input.required<string>();

  protected readonly store = inject(RamadanStore);
  private readonly cal = inject(CalendarService);
  private readonly router = inject(Router);

  /** The picked night, or the coming one (at least 21). */
  protected readonly selected = computed(() => {
    const len = this.store.info()!.len, sel = this.store.selectedNight();
    return sel && sel >= 21 && sel <= len ? sel : Math.min(len, Math.max(21, this.store.dayNumber(this.dayKey()) + 1));
  });
  protected readonly night = computed(() => this.store.nights()[this.selected() - 1]);
  protected readonly eveDate = computed(() => formatDay(fromDayKey(this.night().e)));

  protected readonly tenNights = computed(() =>
    this.store.nights().filter((x) => x.i >= 21).map((x) => {
      const r = this.store.rd(x.e), c = [x.g.p, r.lq, r.it, (r.sd || 0) > 0].filter(Boolean).length;
      return {
        i: x.i,
        cls: [x.i % 2 ? 'odd' : '', x.i === this.selected() ? 'cur' : '', x.fut ? 'fut' : ''].join(' '),
        marks: x.fut ? 'لسه' : c ? '●'.repeat(c) : '—',
      };
    }),
  );

  protected readonly qiyamText = computed(() => {
    const q = this.night().g;
    if (!q.p) return 'سجّله من قسم القيام';
    return (q.a ? arNum(q.a) + ' آية' : 'قمت') + (q.lv ? ' · ' + QIYAM_LEVELS[q.lv][0] : '');
  });

  /**
   * Old rmqlgo: open the qiyam page on that night.
   * TODO(api): the old code also picked tonight/last night inside the qiyam page (qlSel);
   * here the qiyam page gets the night's day, or today for tonight.
   */
  protected openQiyam(nightKey: string): void {
    this.cal.day.set(nightKey === this.store.todayKey() ? new Date() : fromDayKey(nightKey));
    this.router.navigateByUrl('/qiyam');
  }

  /** Old rmsdgo: charity is typed in the "الخير" card. */
  protected scrollToCharity(): void {
    document.querySelector('.rmkhair')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

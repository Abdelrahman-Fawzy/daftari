import { Component, computed, inject } from '@angular/core';
import { CalendarService } from '../../../core/state/calendar.service';
import { addDays, daysOfMonth, formatMonth, fromDayKey, isFuture, toDayKey } from '../../../core/utils/date.utils';
import { arNum, percent } from '../../../core/utils/number.utils';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { QiyamRepository } from '../data/qiyam.repository';
import { LEVELS, shortDay } from '../domain/qiyam';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/**
 * Side column of the qiyam page: last 30 nights strip + runs, and the month of the shown day.
 * Old: qlStats() and qlStrip(30), inside <div class="qlside">.
 */
@Component({
  selector: 'div[appQiyamStats]',
  host: { class: 'qlside' },
  imports: [ZeroBadgeDirective, ArNumPipe],
  template: `
    <section class="card"><h2>آخر ٣٠ ليلة</h2><div class="qls" aria-hidden="true">@for (c of strip(); track c.k) {<i [class]="c.cls" [title]="c.title"></i>}</div><div class="leg"><span><i class="ql0"></i>قمت</span><span><i class="ql1"></i>غير غافل</span><span><i class="ql2"></i>قانت</span><span><i class="ql3"></i>مقنطر</span></div>
      <div class="kpis" style="margin-top:16px"><div><small>السلسلة دلوقتي</small><span class="big">{{ streak() | arNum }}</span> {{ nightsWord(streak()) }}</div><div><small>أطول سلسلة</small><span class="big">{{ longest() | arNum }}</span> {{ nightsWord(longest()) }}</div></div></section>
    <section class="card"><h2>{{ monthName() }}</h2><div class="kpis"><div><small>ليالي القيام</small><span class="big">{{ month().prayed | arNum }}</span> من {{ month().days | arNum }}</div><div><small>آيات الشهر</small><span class="big">{{ month().ayat | arNum }}</span></div><div><small>أحسن ليلة</small><span class="big">{{ month().best | arNum }}</span> آية</div></div>
      @for (l of month().levels; track l.lv) {<div style="margin-top:12px"><div style="display:flex;justify-content:space-between;gap:8px"><span>{{ l.name }} <small style="color:var(--mut)">({{ l.min | arNum }} آية فأكتر)</small></span><span>{{ l.count }}</span></div><div class="bar"><span [style.width.%]="l.pct" [style.background]="l.lv === 3 ? 'var(--acc)' : 'var(--teal2)'"></span></div></div>}</section>
  `,
})
export class QiyamStatsComponent {
  private readonly repo = inject(QiyamRepository);
  private readonly cal = inject(CalendarService);

  protected readonly nightsWord = (x: number) => (x >= 3 && x <= 10 ? 'ليالي' : 'ليلة');

  /** Last 30 nights, oldest first. Old: qlStrip */
  protected readonly strip = computed(() => {
    const now = new Date();
    const out: Array<{ k: string; cls: string; title: string }> = [];
    for (let i = 29; i >= 0; i--) {
      const k = toDayKey(addDays(now, -i)), g = this.repo.night(k);
      const what = g.p ? (g.a ? arNum(g.a) + ' آية' : 'قمت') + (g.lv ? ' · ' + LEVELS[g.lv][0] : '') : 'من غير قيام';
      out.push({ k, cls: g.p ? 'l' + g.lv : '', title: shortDay(fromDayKey(k)) + ': ' + what });
    }
    return out;
  });

  /** Current run (0 when the last night prayed is older than yesterday). */
  protected readonly streak = computed(() => {
    const R = this.repo.run();
    return R.gap != null && R.gap <= 1 ? R.st : 0;
  });

  /** Longest run in the last 400 days. */
  protected readonly longest = computed(() => {
    const now = new Date();
    let lng = 0, cur = 0;
    for (let i = 400; i >= 0; i--) {
      if (this.repo.night(toDayKey(addDays(now, -i))).p) { cur++; lng = Math.max(lng, cur); } else cur = 0;
    }
    return lng;
  });

  protected readonly monthName = computed(() => formatMonth(this.cal.day()));

  /** Month of the shown day, past days only. */
  protected readonly month = computed(() => {
    const ds = daysOfMonth(this.cal.day()).filter((d) => !isFuture(d));
    const G = ds.map((d) => this.repo.night(toDayKey(d)));
    const atLeast = (l: number) => G.filter((x) => x.lv >= l).length;
    const NL = (x: number) => (x === 0 ? 'ولا ليلة' : x === 1 ? 'ليلة' : x === 2 ? 'ليلتين' : x <= 10 ? arNum(x) + ' ليالي' : arNum(x) + ' ليلة');
    return {
      days: ds.length,
      prayed: G.filter((x) => x.p).length,
      ayat: G.reduce((s, x) => s + x.a, 0),
      best: Math.max(0, ...G.map((x) => x.a)),
      levels: ([[1, 'غير غافل'], [2, 'قانت'], [3, 'مقنطر']] as Array<[number, string]>).map(([lv, name]) => ({
        lv, name, min: LEVELS[lv][1], count: NL(atLeast(lv)), pct: percent(atLeast(lv), ds.length),
      })),
    };
  });
}

import { Component, computed, inject, input } from '@angular/core';
import { DayRecordRepository } from '../../../../core/day/day-record.repository';
import { addDays, fromDayKey, toDayKey } from '../../../../core/utils/date.utils';
import { arNum, percent } from '../../../../core/utils/number.utils';
import { QuranService } from '../../data/quran.service';
import { daysBetween, juzRange, shortDate } from '../../domain/mushaf';
import { QuranDay } from '../../domain/quran.models';
import { isWeak } from '../../domain/review-plan';

const W = 600, H = 150;

/**
 * "تقدّمك": memorized pages over time, the last 30 days of review, and the weakest
 * juz (old qrChartCard(isK)). khatim = the review-only view ("التزامك", no chart).
 */
@Component({
  selector: 'section[appQuranChartCard]',
  host: { class: 'card' },
  template: `
    @let x = v();
    @if (khatim()) {
      <h2>التزامك</h2>
    } @else {
      <h2>تقدّمك <small>الصفحات المحفوظة مع الوقت</small></h2>
      @if (x.chart; as g) {
        <svg class="qch2" [attr.viewBox]="'-6 0 ' + (W + 12) + ' ' + (H + 22)" role="img" [attr.aria-label]="'الصفحات المحفوظة مع الوقت: من ' + ar(g.base + 1) + ' لـ ' + ar(g.max)"><path [attr.d]="'M0 ' + (H - 10) + 'H' + W" stroke="var(--line)"/><polyline fill="none" stroke="var(--teal2)" stroke-width="2.5" stroke-linejoin="round" [attr.points]="g.points"/><circle [attr.cx]="W" [attr.cy]="g.lastY" r="4.5" fill="var(--teal2)" stroke="var(--card)" stroke-width="2"/><text [attr.x]="W" [attr.y]="H + 16" text-anchor="start" font-size="13" fill="var(--mut)">{{ g.to }}</text><text x="0" [attr.y]="H + 16" text-anchor="end" font-size="13" fill="var(--mut)">{{ g.from }}</text><text [attr.x]="W - 8" [attr.y]="g.lastY - 10" text-anchor="start" font-size="14" font-weight="700" fill="var(--ink)">{{ ar(g.count) }}</text></svg>
      } @else {
        <p class="note" style="margin-top:0">الرسم هيظهر لما تحفظ صفحتين جداد على الأقل من هنا.</p>
      }
    }
    <h3 class="sh3">الالتزام بالمراجعة آخر ٣٠ يوم <small>{{ ar(x.reviewedDays) }} يوم من ٣٠</small></h3><div class="qstrip">@for (d of x.strip; track d.k) {<i [class]="'v' + d.v" [title]="d.title"></i>}</div>
    @if (x.weakJuz.length) {
      <h3 class="sh3">أضعف أجزاء عندك</h3>
      @for (w of x.weakJuz; track w.j) {
        <div class="srow"><span>الجزء {{ ar(w.j) }}<small>{{ ar(w.w) }} من {{ ar(w.m) }} صفحة محتاجة تثبيت</small></span><div class="bar" style="flex:1"><span [style.width.%]="percent(w.w, w.m)" style="background:var(--red)"></span></div></div>
      }
    }
  `,
})
export class QuranChartCardComponent {
  readonly khatim = input(false);
  private readonly quran = inject(QuranService);
  private readonly days = inject(DayRecordRepository);
  protected readonly ar = arNum;
  protected readonly percent = percent;
  protected readonly W = W;
  protected readonly H = H;

  protected readonly v = computed(() => {
    const C = this.quran.index(), t = new Date(), tk = toDayKey(t);
    const ds = C.mem.map((p) => C.P[p].m).filter((m): m is string => !!m).sort();

    // Last 30 days: 2 = a whole group reviewed, 1 = some pages, 0 = nothing.
    const strip = [...Array(30)].map((_, i) => {
      const k = toDayKey(addDays(t, i - 29)), q: QuranDay = this.days.get(k)['q'] || {};
      const v = q.g && Object.keys(q.g).length ? 2 : q.rv && Object.keys(q.rv).length ? 1 : 0;
      return { k, v, title: `${shortDate(fromDayKey(k))}: ${v === 2 ? 'راجعت' : v ? 'راجعت جزء' : 'مفيش مراجعة'}` };
    });

    let chart = null;
    if (!this.khatim() && ds.length >= 2) {
      const base = C.mem.length - ds.length, days = Math.max(1, daysBetween(ds[0], tk)), pts: Array<[number, number]> = [];
      let n = base;
      ds.forEach((k) => { n++; pts.push([Math.round((daysBetween(ds[0], k) / days) * W), n]); });
      pts.push([W, C.mem.length]);
      const mx = Math.max(...pts.map((x) => x[1])), mn = base;
      const y = (v: number) => Math.round(H - 10 - ((v - mn) / Math.max(1, mx - mn)) * (H - 30));
      chart = {
        base, max: mx, count: C.mem.length, lastY: y(C.mem.length),
        points: pts.map(([x, v]) => x + ',' + y(v)).join(' '),
        from: shortDate(fromDayKey(ds[0])), to: shortDate(t),
      };
    }

    const J: Array<{ j: number; m: number; w: number }> = [];
    for (let j = 1; j <= 30; j++) {
      const [a, b] = juzRange(j);
      let m = 0, w = 0;
      for (let p = a; p <= b; p++) if (C.memSet.has(p)) { m++; if (isWeak(C.P[p])) w++; }
      if (m) J.push({ j, m, w });
    }
    J.sort((a, b) => b.w / b.m - a.w / a.m);

    return { strip, reviewedDays: strip.filter((d) => d.v).length, chart, weakJuz: J.filter((x) => x.w).slice(0, 5) };
  });
}

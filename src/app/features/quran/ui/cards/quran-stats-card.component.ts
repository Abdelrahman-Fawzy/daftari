import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DayRecordRepository } from '../../../../core/day/day-record.repository';
import { addDays, toDayKey } from '../../../../core/utils/date.utils';
import { arNum, arNum1 } from '../../../../core/utils/number.utils';
import { LINES_PER_PAGE as QL } from '../../../../shared/data/quran.data';
import { QuranService } from '../../data/quran.service';
import { linesText } from '../../domain/mushaf';
import { QuranDay } from '../../domain/quran.models';
import { QuranKpiComponent } from '../kpi.component';

/**
 * The Quran card of the stats page for a period (old qrStatsCard(f, t)).
 * Show it only when Quran is set up:
 *   @if (quran.isSetUp()) { <section appQuranStatsCard [from]="f" [to]="t"></section> }
 */
@Component({
  selector: 'section[appQuranStatsCard]',
  imports: [RouterLink, QuranKpiComponent],
  host: { class: 'card' },
  template: `
    @let x = v();
    <h2>القرآن <small><a routerLink="/quran">صفحة القرآن</a></small></h2>
    <div class="kpis">
      @if (x.showNew) {
        <div appQuranKpi label="حفظت" [value]="x.newPages" unit=" صفحة" [sub]="x.newLines"></div>
      }
      <div appQuranKpi label="أيام المراجعة" [value]="ar(x.rvd)" unit=" يوم" [sub]="ar(x.rvp) + ' صفحة اتراجعت'"></div>
      @if (x.tl) {
        <div appQuranKpi label="أوراد التلاوة" [value]="ar(x.tlw)" [sub]="x.th ? 'ختمت ' + ar(x.th) + ' ' + (x.th === 1 ? 'ختمة' : 'ختمات') : 'في الفترة دي'"></div>
      }
      @if (x.kh) {
        <div appQuranKpi label="ختمات المراجعة" [value]="ar(x.kh)" sub="في الفترة دي"></div>
      }
    </div>
  `,
})
export class QuranStatsCardComponent {
  readonly from = input.required<Date>();
  readonly to = input.required<Date>();

  private readonly quran = inject(QuranService);
  private readonly days = inject(DayRecordRepository);
  protected readonly ar = arNum;

  protected readonly v = computed(() => {
    const c = this.quran.config()!, fk = toDayKey(this.from()), tk = toDayKey(this.to());
    let nw = 0, rvd = 0, rvp = 0, tlw = 0;
    for (let d = new Date(this.from()); toDayKey(d) <= tk; d = addDays(d, 1)) {
      const x: QuranDay | undefined = this.days.get(toDayKey(d))['q'];
      if (!x) continue;
      nw += x.nw || 0;
      const n = x.rv ? Object.keys(x.rv).length : 0;
      if (n) { rvd++; rvp += n; }
      tlw += (x.td || []).length;
    }
    const st = this.quran.status(), inRange = (h?: string[]) => (h || []).filter((k) => k >= fk && k <= tk).length;
    return {
      showNew: !(c.dir === 'none' && !nw), newPages: arNum1(Math.round((nw / QL) * 10) / 10), newLines: linesText(nw),
      rvd, rvp, tl: !!c.tl, tlw, th: inRange(st.t?.h), kh: inRange(st.kh?.h) + inRange(st.fch),
    };
  });
}

import { Component, computed, inject } from '@angular/core';
import { RowActionsComponent } from '../../../../shared/components/row-actions/row-actions.component';
import { fromDayKey } from '../../../../core/utils/date.utils';
import { QadaService } from '../../data/qada.service';
import { PRAYERS } from '../../domain/prayer.rules';
import { QadaPeriod, daysCount, durationText, prayerNames, prayersCount } from '../../domain/qada';

const date = (k: string) => fromDayKey(k).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' });

/** The periods added so far, and the single missed prayers. */
@Component({
  selector: 'section[appQadaPeriodsCard]',
  host: { class: 'card' },
  imports: [RowActionsComponent],
  template: `
    <h2>اللي حسبته</h2>
    @for (x of rows(); track x.id) {
      <div class="row"><span class="t">{{ x.title }}<br><small class="note">{{ x.detail }}</small></span><app-row-actions [name]="x.title" (edit)="qada.editing.set(x.x)" (remove)="qada.removePeriod(x.id)" /></div>
    }
    <h3 class="sh3">صلوات متفرقة</h3>
    <p class="note" style="margin-top:0">لو فاتتك صلوات من هنا ومن هنا، اكتب عددها.</p>
    <div class="cfg zk zk3">
      @for (s of singles(); track s.p) {
        <label class="fld"><span>{{ s.n }}</span><input type="number" min="0" inputmode="numeric" placeholder="صفر" [value]="s.v" (change)="qada.setSingles(s.p, $any($event.target).value)"></label>
      }
    </div>
  `,
})
export class QadaPeriodsCardComponent {
  protected readonly qada = inject(QadaService);

  protected readonly rows = computed(() => this.qada.periods().map((x) => ({ x, id: x.id, title: this.title(x), detail: this.detail(x) })));
  protected readonly singles = computed(() => {
    const init = this.qada.record().init;
    return PRAYERS.map(([p, n]) => ({ p, n, v: String(+init[p] || '') }));
  });

  private title(x: QadaPeriod): string {
    if (x.from && x.to) return `من ${date(x.from)} لـ ${date(x.to)}`;
    return durationText(x.y, x.m, x.d) + (x.cal === 'h' && (x.y || x.m) ? ' هجري' : '');
  }

  private detail(x: QadaPeriod): string {
    const excused = x.ex ? ' (من غير أيام العذر)' : '';
    return `${daysCount(x.days)}${excused} · ${prayerNames(x.ps)} · ${prayersCount(x.days * x.ps.length)}`;
  }
}

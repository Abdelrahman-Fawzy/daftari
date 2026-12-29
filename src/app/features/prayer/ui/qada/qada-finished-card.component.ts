import { Component, computed, inject } from '@angular/core';
import { formatHijri, fromDayKey } from '../../../../core/utils/date.utils';
import { QadaService } from '../../data/qada.service';
import { prayersCount } from '../../domain/qada';

/** After everything was made up and the count started over: what was finished, and a way back. */
@Component({
  selector: 'section[appQadaFinishedCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    @if (last(); as x) {
      <h2>خلصت اللي كان عليك</h2>
      <p class="rmbig">تقبّل الله، قضيت {{ x.prayers }}</p>
      <p class="note" style="margin-top:0">خلصتها يوم {{ x.date }} ({{ x.hijri }})، والحساب بدأ من الصفر.</p>
      <button class="btn ghost" (click)="qada.reopen()">رجّع الحساب ده</button>
    }
  `,
})
export class QadaFinishedCardComponent {
  protected readonly qada = inject(QadaService);
  protected readonly last = computed(() => {
    const x = this.qada.lastFinished();
    if (!x) return null;
    const d = fromDayKey(x.day);
    return {
      prayers: prayersCount(x.n), hijri: formatHijri(d),
      date: d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }),
    };
  });
}

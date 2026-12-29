import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { percent } from '../../../../core/utils/number.utils';
import { ArNumPipe } from '../../../../shared/pipes/ar-num.pipe';
import { QadaService } from '../../data/qada.service';

/** The missed prayers in short, on the prayer page. Everything else is on their own page (#qada). */
@Component({
  selector: 'section[appQadaCard]',
  host: { class: 'card' },
  imports: [ArNumPipe, RouterLink],
  template: `
    <h2>الصلوات الفائتة @if (q().tot) {<small>فاضل {{ q().left | arNum }} من {{ q().tot | arNum }}</small>}</h2>
    @if (q().tot) {
      <div class="bar" style="margin:-4px 0 10px"><span [style.width.%]="pc(q().tot - q().left, q().tot)"></span></div>
    } @else {
      <p class="note" style="margin-top:0">لو عليك صلوات فايتة، اكتب المدة بالسنين والشهور والأيام وهنحسبها ونتابع قضاءها معاك.</p>
    }
    <a class="btn ghost" routerLink="/qada">{{ q().tot ? 'تابع القضاء' : 'احسب اللي عليك' }}</a>
  `,
})
export class QadaCardComponent {
  protected readonly q = inject(QadaService).info;
  protected readonly pc = percent;
}

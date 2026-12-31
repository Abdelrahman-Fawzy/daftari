import { Component, inject } from '@angular/core';
import { CalendarService } from '../../core/state/calendar.service';
import { QadaService } from './data/qada.service';
import { QadaCalculatorCardComponent } from './ui/qada/qada-calculator-card.component';
import { QadaFinishedCardComponent } from './ui/qada/qada-finished-card.component';
import { QadaPeriodsCardComponent } from './ui/qada/qada-periods-card.component';
import { QadaPlanCardComponent } from './ui/qada/qada-plan-card.component';
import { QadaStartCardComponent } from './ui/qada/qada-start-card.component';
import { QadaSummaryCardComponent } from './ui/qada/qada-summary-card.component';

/** #qada: the missed prayers: how many, what was made up, and when they will be finished. */
@Component({
  selector: 'app-qada-page',
  host: { style: 'display:contents' },
  imports: [QadaCalculatorCardComponent, QadaFinishedCardComponent, QadaPeriodsCardComponent, QadaPlanCardComponent, QadaStartCardComponent, QadaSummaryCardComponent],
  template: `
    <div class="mhead"><h2>الصلوات الفائتة</h2></div>
    <div class="grid">
      @if (qada.info().tot) {
        <section appQadaSummaryCard [dayKey]="cal.dayKey()"></section>
      }
      @if (!qada.info().tot && qada.lastFinished()) {
        <section appQadaFinishedCard></section>
      }
      <section appQadaCalculatorCard></section>
      @if (qada.info().left) {
        <section appQadaStartCard></section>
        <section appQadaPlanCard></section>
      }
      <section appQadaPeriodsCard></section>
      <section class="card jnote" style="grid-column:1/-1"><p>«من نسي صلاةً أو نام عنها، فكفارتها أن يصلّيها إذا ذكرها» (مسلم ٦٨٤).</p><p class="note">الحساب هنا تقدير يساعدك تتابع. ولو سبت الصلاة فترة طويلة، اسأل حد من أهل العلم عن اللي عليك وطريقة القضاء.</p></section>
    </div>
  `,
})
export class QadaPage {
  protected readonly cal = inject(CalendarService);
  protected readonly qada = inject(QadaService);
}

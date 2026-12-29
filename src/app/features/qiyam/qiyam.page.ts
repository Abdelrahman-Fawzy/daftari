import { Component, inject } from '@angular/core';
import { CalendarService } from '../../core/state/calendar.service';
import { QiyamCardComponent } from './ui/qiyam-card.component';
import { QiyamStatsComponent } from './ui/qiyam-stats.component';

/** #qiyam. Old: vQiyam */
@Component({
  selector: 'app-qiyam-page',
  host: { style: 'display:contents' },
  imports: [QiyamCardComponent, QiyamStatsComponent],
  template: `
    <div class="mhead"><h2>قيام الليل</h2></div>
    <div class="grid">
      <section appQiyamCard [dayKey]="cal.dayKey()" [full]="true"></section>
      <div appQiyamStats></div>
      <section class="card jnote" style="grid-column:1/-1"><p>«عليكم بقيام الليل، فإنه دأب الصالحين قبلكم، وهو قربة إلى ربكم، ومكفرة للسيئات، ومنهاة للإثم» (الترمذي ٣٥٤٩، وحسّنه الألباني).</p></section>
    </div>
  `,
})
export class QiyamPage {
  protected readonly cal = inject(CalendarService);
}

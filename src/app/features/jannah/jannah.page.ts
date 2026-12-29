import { Component, inject } from '@angular/core';
import { PageTabsService } from '../../layout/page-tabs/page-tabs.service';
import { CalendarService } from '../../core/state/calendar.service';
import { JannahService } from './data/jannah.service';
import { AutoCardComponent, DeedsCardComponent, DhikrCardComponent, GardenCardComponent } from './ui/day-view.components';
import { AllCardComponent, MonthCardComponent } from './ui/range-view.components';

/**
 * ابني جنتك (old vJannah): dividers: today's dhikr, today's deeds, the month, since the start.
 * The day bar on top is shown by the app frame (a daily page).
 */
@Component({
  selector: 'app-jannah-page',
  imports: [GardenCardComponent, DhikrCardComponent, DeedsCardComponent, AutoCardComponent, MonthCardComponent, AllCardComponent],
  host: { style: 'display:contents' },
  template: `
    <div class="mhead"><h2>ابني جنتك</h2></div>
    <div class="grid">
      @switch (tabs.current()) {
        @case ('month') { <section appJannahMonthCard></section> }
        @case ('all') { <section appJannahAllCard></section> }
        @case ('deeds') {
          <section appJannahDeedsCard [dayKey]="k()"></section>
          <section appJannahAutoCard [dayKey]="k()"></section>
        }
        @default {
          <section appJannahDhikrCard [dayKey]="k()"></section>
          <section appJannahGardenCard [dayKey]="k()"></section>
          @if (jannah.hasAnything(k())) {
            <div style="grid-column:1/-1"><button class="btn ghost jall" (click)="jannah.clearDay(k())">امسح كل أذكار وأعمال اليوم ده</button></div>
          }
        }
      }
      <section class="card jnote" style="grid-column:1/-1"><p>الأعداد دي للتشجيع بس، والجزاء الحقيقي والقبول عند الله، وبيعتمد على النية والإخلاص. وهي مأخوذة من نص الحديث، وحسنات القرآن تقريبية من عدد الصفحات. اللهم اجعلنا من أهل الفردوس الأعلى.</p></section>
    </div>
  `,
})
export class JannahPage {
  protected readonly tabs = inject(PageTabsService);
  private readonly cal = inject(CalendarService);
  protected readonly jannah = inject(JannahService);
  protected readonly k = this.cal.dayKey;
}

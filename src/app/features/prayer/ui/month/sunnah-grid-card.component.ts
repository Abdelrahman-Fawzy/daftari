import { Component, computed, inject } from '@angular/core';
import { ArNumPipe } from '../../../../shared/pipes/ar-num.pipe';
import { PrayerDayService } from '../../data/prayer-day.service';
import { PrayerMonthService } from '../../data/prayer-month.service';
import { SUNNAH_LIST, rakahText, sunnahDone, sunnahRakahs } from '../../domain/prayer.rules';

/** Old: "السنن الرواتب يوم بيوم" card of vPrayer (data-a="sk"). */
@Component({
  selector: 'section[appSunnahGridCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  imports: [ArNumPipe],
  template: `
    <h2>السنن الرواتب يوم بيوم <small>{{ total() | arNum }} من {{ month.past().length * 12 | arNum }} ركعة</small></h2>
    <p class="note" style="margin:-4px 0 10px">علّم الرواتب لأي يوم في الشهر، حتى الأيام اللي فاتت.</p>
    <div class="mg"><table class="rt rtx"><thead><tr><th></th>@for (d of month.allDays(); track $index) {<th>{{ d.getDate() | arNum }}</th>}</tr></thead><tbody>
      @for (x of sunnah; track x.id) {
        <tr><th>{{ x.name }}<small>{{ rk(x.r) }}</small></th>
          @for (d of month.allDays(); track $index) {
            <td><button [class.mos]="done(d, x.id)" [class.fut]="month.isFuture(d)" [class.tod]="month.isToday(d)" [disabled]="month.isFuture(d)" [attr.aria-pressed]="done(d, x.id)" [attr.aria-label]="x.name + ' ' + (d.getDate() | arNum)" (click)="day.toggleSunnah(month.key(d), x.id)"></button></td>
          }
        </tr>
      }
      <tr><th>الركعات</th>
        @for (d of month.allDays(); track $index) {
          <td class="rn" [class.full]="rakahs(d) === 12">{{ month.isFuture(d) ? '' : (rakahs(d) | arNum) }}</td>
        }
      </tr>
    </tbody></table></div>
  `,
})
export class SunnahGridCardComponent {
  protected readonly month = inject(PrayerMonthService);
  protected readonly day = inject(PrayerDayService);
  protected readonly sunnah = SUNNAH_LIST;
  protected readonly rk = rakahText;
  protected readonly total = computed(() => this.month.past().reduce((t, d) => t + sunnahRakahs(this.month.doc(d)), 0));

  protected done(d: Date, id: string): boolean {
    return sunnahDone(this.month.doc(d), id);
  }

  protected rakahs(d: Date): number {
    return sunnahRakahs(this.month.doc(d));
  }
}

import { Component, inject } from '@angular/core';
import { SettingsService } from '../../../../core/settings/settings.service';
import { ArNumPipe } from '../../../../shared/pipes/ar-num.pipe';
import { PrayerDayService } from '../../data/prayer-day.service';
import { PrayerMonthService } from '../../data/prayer-month.service';
import { PRAYERS, PrayerId, inMosque, isPrayed } from '../../domain/prayer.rules';

/** Old: "يوم بيوم" card of vPrayer. Each tap: not prayed → at home → in the mosque (data-a="pk"). */
@Component({
  selector: 'section[appPrayerGridCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  imports: [ArNumPipe],
  template: `
    <h2>يوم بيوم</h2>
    <div class="mg"><table><thead><tr><th></th>@for (d of month.allDays(); track $index) {<th>{{ d.getDate() | arNum }}</th>}</tr></thead><tbody>
      @for (pr of prayers; track pr[0]) {
        <tr><th>{{ pr[1] }}</th>
          @for (d of month.allDays(); track $index) {
            <td><button [class]="state(d, pr[0])" [class.fut]="month.isFuture(d)" [class.tod]="month.isToday(d)" [disabled]="month.isFuture(d)" [attr.aria-label]="pr[1] + ' ' + (d.getDate() | arNum) + ': ' + stateText(state(d, pr[0]))" (click)="day.toggleMosque(month.key(d), pr[0], true)"></button></td>
          }
        </tr>
      }
    </tbody></table></div>
    <div class="leg"><span><i style="background:var(--goldfill)"></i>في المسجد</span><span><i style="background:var(--teal2)"></i>في البيت</span><span><i style="background:var(--soft)"></i>ماصليتش</span></div>
    <p class="note">كل دوسة على المربع بتغيّره: ماصليتش ← في البيت ← في المسجد.</p>
  `,
})
export class PrayerGridCardComponent {
  protected readonly month = inject(PrayerMonthService);
  protected readonly day = inject(PrayerDayService);
  private readonly male = inject(SettingsService).isMale;
  protected readonly prayers = PRAYERS;

  /** 'mos' in the mosque, 'on' at home, '' not prayed. */
  protected state(d: Date, p: PrayerId): string {
    const x = this.month.doc(d);
    return inMosque(x, p, this.male()) ? 'mos' : isPrayed(x, p) ? 'on' : '';
  }

  protected stateText(st: string): string {
    return st === 'mos' ? 'في المسجد' : st ? 'في البيت' : 'ماصليتش';
  }
}

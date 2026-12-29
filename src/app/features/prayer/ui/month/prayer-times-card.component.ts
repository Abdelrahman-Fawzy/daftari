import { Component, computed, inject } from '@angular/core';
import { ToastService } from '../../../../core/ui/toast.service';
import { PrayerLocationService } from '../../data/prayer-location.service';
import { CALC_METHODS, CalcMethodId, TIMES_ROW, calcPrayerTimes, formatClock } from '../../domain/prayer-times';
import { CitySelectComponent } from '../city-select.component';

/** Old: "مواقيت الصلاة" card of vPrayerExtra: today's times, city, method, my location. */
@Component({
  selector: 'section[appPrayerTimesCard]',
  host: { class: 'card' },
  imports: [CitySelectComponent],
  template: `
    <h2>مواقيت الصلاة <small data-u>{{ loc.location().city }}</small></h2>
    <div class="ptl big2">
      @for (r of row; track r[0]) {
        <span><small>{{ r[1] }}</small>{{ clock(times()[r[0]]) }}</span>
      }
    </div>
    <div class="cfg" style="margin-top:12px"><label class="fld"><span>المدينة</span><select appCitySelect></select></label><label class="fld"><span>طريقة الحساب</span><select (change)="setMethod($event)">
      @for (m of methods; track m[0]) {
        <option [value]="m[0]" [selected]="loc.location().meth === m[0]">{{ m[1].n }}</option>
      }
    </select></label></div>
    <button class="btn ghost" style="margin-top:10px" (click)="useMyPosition()">استخدم موقعي</button>
    <p class="note">المواقيت بتتحسب في الصفحة نفسها، وممكن تفرق دقيقة أو اتنين عن التقويم الرسمي. لما تعلّم صلاة النهارده، الصفحة بتسجّل لوحدها إنها في أول الوقت أو في وقتها أو آخره.</p>
  `,
})
export class PrayerTimesCardComponent {
  protected readonly loc = inject(PrayerLocationService);
  private readonly toast = inject(ToastService);
  protected readonly row = TIMES_ROW;
  protected readonly methods = Object.entries(CALC_METHODS) as Array<[CalcMethodId, { n: string }]>;
  protected readonly times = computed(() => calcPrayerTimes(new Date(), this.loc.location()));

  protected clock(mn: number): string {
    return formatClock(mn, new Date());
  }

  protected setMethod(e: Event): void {
    this.loc.setMethod((e.target as HTMLSelectElement).value as CalcMethodId);
  }

  protected async useMyPosition(): Promise<void> {
    this.toast.show(await this.loc.useMyPosition());
  }
}

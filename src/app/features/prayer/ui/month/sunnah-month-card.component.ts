import { Component, computed, inject } from '@angular/core';
import { percent } from '../../../../core/utils/number.utils';
import { ArNumPipe } from '../../../../shared/pipes/ar-num.pipe';
import { PrayerMonthService } from '../../data/prayer-month.service';
import { SUNNAH_LIST, rakahText, sunnahDone, sunnahRakahs } from '../../domain/prayer.rules';
import { ZeroBadgeDirective } from '../../../../shared/directives/zero-badge.directive';

/** Old: "السنن الرواتب" card of vPrayer. The 12 rakahs of the month. */
@Component({
  selector: 'section[appSunnahMonthCard]',
  host: { class: 'card' },
  imports: [ZeroBadgeDirective, ArNumPipe],
  template: `
    <h2>السنن الرواتب <small>١٢ ركعة في اليوم</small></h2>
    <div class="kpis"><div><small>ركعات الشهر</small><span class="big">{{ R() | arNum }}</span> من {{ L() * 12 | arNum }}</div><div><small>النسبة</small><span class="big">{{ pc(R(), L() * 12) | arNum }}٪</span></div><div><small>أيام الـ١٢ ركعة كاملة</small><span class="big">{{ full() | arNum }}</span></div></div>
    @for (x of rows(); track x.id) {
      <div style="margin-top:14px"><div style="display:flex;justify-content:space-between;gap:8px"><span>{{ x.name }} <small style="color:var(--mut)">({{ x.rk }})</small></span><span>{{ x.c | arNum }} / {{ L() | arNum }}</span></div><div class="bar"><span [style.width.%]="pc(x.c, L())" style="background:var(--goldfill)"></span></div></div>
    }
    <p class="note">الرواتب: ٢ قبل الفجر، و٤ قبل الظهر و٢ بعده، و٢ بعد المغرب، و٢ بعد العشاء.</p>
  `,
})
export class SunnahMonthCardComponent {
  private readonly month = inject(PrayerMonthService);
  protected readonly pc = percent;

  private readonly docs = computed(() => this.month.past().map((d) => this.month.doc(d)));
  protected readonly L = computed(() => this.docs().length);
  protected readonly R = computed(() => this.docs().reduce((t, x) => t + sunnahRakahs(x), 0));
  protected readonly full = computed(() => this.docs().filter((x) => sunnahRakahs(x) === 12).length);
  protected readonly rows = computed(() =>
    SUNNAH_LIST.map((x) => ({ ...x, rk: rakahText(x.r), c: this.docs().filter((d) => sunnahDone(d, x.id)).length })),
  );
}

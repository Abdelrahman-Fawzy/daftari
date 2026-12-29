import { Component, computed, inject } from '@angular/core';
import { SettingsService } from '../../../../core/settings/settings.service';
import { percent } from '../../../../core/utils/number.utils';
import { ArNumPipe } from '../../../../shared/pipes/ar-num.pipe';
import { PrayerMonthService } from '../../data/prayer-month.service';
import { PRAYERS, inMosque, isPrayed } from '../../domain/prayer.rules';
import { ZeroBadgeDirective } from '../../../../shared/directives/zero-badge.directive';

/** Old: the first card of vPrayer. Prayers of the month, mosque against home. */
@Component({
  selector: 'section[appPrayerMonthSummary]',
  host: { class: 'card' },
  imports: [ZeroBadgeDirective, ArNumPipe],
  template: `
    <div class="kpis"><div><small>صليت</small><span class="big">{{ tot() | arNum }}</span> من {{ n5() | arNum }}</div><div><small>النسبة</small><span class="big">{{ pc(tot(), n5()) | arNum }}٪</span></div>@if (male()) {<div><small>في المسجد</small><span class="big">{{ totM() | arNum }}</span> · {{ pc(totM(), tot()) | arNum }}٪ من صلاتك</div><div><small>في البيت</small><span class="big">{{ totH() | arNum }}</span> · {{ pc(totH(), tot()) | arNum }}٪ من صلاتك</div>}<div><small>أيام كاملة</small><span class="big">{{ fullDays() | arNum }}</span></div>@if (male()) {<div><small>أيام كلها في المسجد</small><span class="big">{{ mosqueDays() | arNum }}</span></div>}</div>
    <div style="margin-top:18px"><div style="display:flex;justify-content:space-between"><b>المسجد مقابل البيت</b><span>{{ pc(totM(), tot()) | arNum }}٪ / {{ pc(totH(), tot()) | arNum }}٪</span></div><div class="stk" style="height:16px"><span class="sm" [style.width.%]="pc(totM(), tot())"></span><span class="sh" [style.width.%]="tot() ? 100 - pc(totM(), tot()) : 0"></span></div></div>
    @for (r of rows(); track r.p) {
      <div style="margin-top:14px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span>{{ r.n }}</span><span style="color:var(--mut);font-size:14px">{{ r.c | arNum }} / {{ L() | arNum }} · مسجد {{ r.m | arNum }} · بيت {{ r.c - r.m | arNum }}</span></div><div class="stk"><span class="sm" [style.width.%]="pc(r.m, L())"></span><span class="sh" [style.width.%]="pc(r.c, L()) - pc(r.m, L())"></span></div></div>
    }
    <div class="leg"><span><i style="background:var(--goldfill)"></i>في المسجد</span><span><i style="background:var(--teal2)"></i>في البيت</span><span><i style="background:var(--soft)"></i>ماصليتش</span></div>
    <p class="note">بيتحسب على الأيام اللي عدّت من الشهر بس.{{ male() ? ' نسبة المسجد والبيت محسوبة من الصلوات اللي صليتها.' : '' }}</p>
  `,
})
export class PrayerMonthSummaryCardComponent {
  private readonly month = inject(PrayerMonthService);
  protected readonly male = inject(SettingsService).isMale;
  protected readonly pc = percent;

  private readonly docs = computed(() => this.month.past().map((d) => this.month.doc(d)));
  protected readonly L = computed(() => this.docs().length);
  protected readonly n5 = computed(() => this.L() * 5);
  protected readonly rows = computed(() =>
    PRAYERS.map(([p, n]) => ({
      p, n,
      c: this.docs().filter((x) => isPrayed(x, p)).length,
      m: this.docs().filter((x) => inMosque(x, p, this.male())).length,
    })),
  );
  protected readonly tot = computed(() => this.rows().reduce((s, r) => s + r.c, 0));
  protected readonly totM = computed(() => this.rows().reduce((s, r) => s + r.m, 0));
  protected readonly totH = computed(() => this.tot() - this.totM());
  protected readonly fullDays = computed(() => this.docs().filter((x) => PRAYERS.every(([p]) => isPrayed(x, p))).length);
  protected readonly mosqueDays = computed(() => this.docs().filter((x) => PRAYERS.every(([p]) => inMosque(x, p, this.male()))).length);
}

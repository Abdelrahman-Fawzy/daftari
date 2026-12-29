import { Component, computed, inject } from '@angular/core';
import { SettingsService } from '../../../../core/settings/settings.service';
import { addDays, toDayKey, todayKey, weekRange } from '../../../../core/utils/date.utils';
import { arNum } from '../../../../core/utils/number.utils';
import { PrayerHistoryService } from '../../data/prayer-history.service';
import { heatClass } from '../../domain/prayer-month.stats';
import { PRAYERS, inMosque, prayedCount } from '../../domain/prayer.rules';

/** Old: "سنة كاملة" card (pHeat): one square per day for the last year. */
@Component({
  selector: 'section[appPrayerYearCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    <h2>سنة كاملة</h2>
    <div class="hm">
      @for (c of cells(); track $index) {
        <i [class]="c.cls" [attr.title]="c.title"></i>
      }
    </div>
    <p class="note">كل مربع يوم. {{ male() ? 'البرتقاني الخمسة في المسجد، ' : '' }}الغامق الخمسة كاملين، الفاتح صليت جزء، والرمادي ما اتسجلش فيه صلاة.</p>
  `,
})
export class PrayerYearCardComponent {
  private readonly history = inject(PrayerHistoryService);
  protected readonly male = inject(SettingsService).isMale;

  protected readonly cells = computed(() => {
    const tk = todayKey(), end = new Date(), first = this.history.firstDayKey(), male = this.male();
    const last = toDayKey(weekRange(end)[1]);
    const out: Array<{ cls: string; title: string | null }> = [];
    for (let d = weekRange(addDays(end, -364))[0]; toDayKey(d) <= last; d = addDays(d, 1)) {
      const k = toDayKey(d);
      if (k > tk || k < first) { out.push({ cls: k > tk ? 'fut' : 'off', title: null }); continue; }
      const x = this.history.day(k);
      const n = prayedCount(x), m = PRAYERS.filter(([p]) => inMosque(x, p, male)).length;
      const date = d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
      out.push({ cls: heatClass(x, male), title: `${date}: ${arNum(n)} صلوات · ${arNum(m)} في المسجد` });
    }
    return out;
  });
}

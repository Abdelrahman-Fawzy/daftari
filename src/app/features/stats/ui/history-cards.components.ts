import { Component, ElementRef, afterRenderEffect, computed, inject, input, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { SettingsService } from '../../../core/settings/settings.service';
import { CalendarService } from '../../../core/state/calendar.service';
import { fromDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { StatsHistoryService } from '../data/stats-history.service';
import { arYear } from '../domain/periods';

/** "سنة ٢٠٢٦ يوم بيوم": the year map; a day opens its page (old stYear + stday). */
@Component({
  selector: 'section[appStatsYearCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    @let yr = data();
    <h2>سنة {{ yearText() }} يوم بيوم <small>متوسط {{ ar(yr.avg) }}٪ · عدّيت هدفك {{ ar(yr.hit) }} يوم من {{ ar(yr.n) }}</small></h2>
    <div class="hm shm" #map>@for (c of yr.cells; track $index) {@if (c.pad) {<i class="off" aria-hidden="true"></i>} @else if (c.k) {<button [class]="c.cls" [title]="c.title" [attr.aria-label]="c.title" (click)="open(c.k)"></button>} @else {<i [class]="c.cls" [title]="c.title"></i>}}</div>
    <div class="hml"><span>أقل</span><i style="background:var(--soft)"></i><i style="background:var(--q1)"></i><i style="background:var(--q2)"></i><i style="background:var(--q3)"></i><i style="background:var(--q4)"></i><span>أكتر · الغامق خالص = عدّيت هدفك ({{ ar(goal()) }}٪)</span></div>
    <p class="note">دوس على أي يوم يفتحلك صفحته.</p>
  `,
})
export class StatsYearCardComponent {
  readonly year = input.required<number>();
  readonly goal = input.required<number>();
  private readonly history = inject(StatsHistoryService);
  private readonly settings = inject(SettingsService);
  private readonly calendar = inject(CalendarService);
  private readonly router = inject(Router);
  private readonly map = viewChild<ElementRef<HTMLElement>>('map');
  protected readonly ar = arNum;
  protected readonly data = computed(() => this.history.year(this.year(), this.goal()));
  protected readonly yearText = computed(() => arYear(this.year()));

  constructor() {
    // Old render(): every .hm is scrolled to its end after drawing.
    afterRenderEffect(() => {
      this.data();
      const el = this.map()?.nativeElement;
      if (el) el.scrollLeft = el.scrollWidth;
    });
  }

  /** Old: stday. Opens that day on the prayer page (or habits when prayer is off). */
  protected open(k: string): void {
    this.calendar.day.set(fromDayKey(k));
    this.router.navigateByUrl(this.settings.isSectionOn('prayer') ? '/prayer' : '/habits');
    scrollTo(0, 0);
  }
}

/** "الأرقام القياسية" since the first day (old stRecords). */
@Component({
  selector: 'section[appStatsRecordsCard]',
  host: { class: 'card' },
  template: `<h2>الأرقام القياسية <small>من أول ما بدأت</small></h2><div class="recs">@for (r of history.records(); track $index) {<div><small>{{ r[0] }}</small><b>{{ r[1] }}</b><span [attr.data-u]="r[3] ? '' : null">{{ r[2] }}</span></div>}</div>`,
})
export class StatsRecordsCardComponent {
  protected readonly history = inject(StatsHistoryService);
}

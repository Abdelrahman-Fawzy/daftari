import { Component, computed, inject } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { WeightViewState } from '../data/weight-view-state.service';
import { WeightRepository } from '../data/weight.repository';
import { ar1, planDate, planPosition, planWeeks, shortWeekday } from '../domain/weight-plan';

/** "المتابعة اليومية": walk / water ticks, one week at a time (old vWeight daily part + 'wd' + 'wdw'). */
@Component({
  selector: 'section[appDailyTrackingCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    <h2>المتابعة اليومية <small>المجموع: مشي {{ ar(totals().walk) }} يوم ({{ ar(totals().walk * c().walk) }} دقيقة) · مية {{ ar(totals().water) }} يوم من {{ ar(weeks() * 7) }}</small></h2>
    <p class="note" style="margin:-4px 0 10px">دوس «مشي» لو مشيت {{ ar(c().walk) }} دقيقة في اليوم ده، و«مية» لو شربت {{ ar1(c().water) }} لتر.</p>
    <div class="wkn"><button class="btn ghost" [disabled]="week().w <= 1" aria-label="الأسبوع اللي قبله" (click)="move(-1)">›</button><b>أسبوع {{ ar(week().w) }} من {{ ar(weeks()) }}{{ week().isNow ? ' · الأسبوع ده' : '' }}</b><button class="btn ghost" [disabled]="week().w >= weeks()" aria-label="الأسبوع اللي بعده" (click)="move(1)">‹</button></div>
    <div class="wk" [class.cwk]="week().isNow"><div class="wkh"><b>أسبوع {{ ar(week().w) }}</b><span>مشي {{ ar(week().walk) }}/٧ · مية {{ ar(week().water) }}/٧</span></div><div class="wdays">
      @for (d of week().days; track d.key) {
        <div class="wday" [class.tdy]="d.today"><small>{{ d.label }}</small><button class="wck" [class.on]="d.walk" [attr.aria-pressed]="d.walk" [attr.aria-label]="'مشي ' + d.label" (click)="repo.toggleDay('walk', d.key)">{{ d.walk ? '✓' : 'مشي' }}</button><button class="wck wq" [class.on]="d.water" [attr.aria-pressed]="d.water" [attr.aria-label]="'مية ' + d.label" (click)="repo.toggleDay('water', d.key)">{{ d.water ? '✓' : 'مية' }}</button></div>
      }
    </div></div>
  `,
})
export class DailyTrackingCardComponent {
  protected readonly repo = inject(WeightRepository);
  private readonly state = inject(WeightViewState);
  protected readonly ar = arNum;
  protected readonly ar1 = ar1;
  protected readonly c = this.repo.config;
  protected readonly weeks = computed(() => planWeeks(this.c()));
  private readonly now = computed(() => planPosition(this.c()));

  /** Ticked days in all plan weeks. */
  protected readonly totals = computed(() => {
    const dy = this.repo.days();
    let walk = 0, water = 0;
    for (let w = 1; w <= this.weeks(); w++)
      for (let d = 1; d <= 7; d++) { if (dy.walk[w + '-' + d]) walk++; if (dy.water[w + '-' + d]) water++; }
    return { walk, water };
  });

  private readonly selected = computed(() => Math.min(this.weeks(), Math.max(1, this.state.trackingWeek() || (this.now()?.w ?? 1))));

  protected readonly week = computed(() => {
    const c = this.c(), dy = this.repo.days(), now = this.now(), w = this.selected();
    const days = [1, 2, 3, 4, 5, 6, 7].map((d) => {
      const key = w + '-' + d, dt = planDate(c, w, d);
      return { key, walk: !!dy.walk[key], water: !!dy.water[key], today: !!now && now.w === w && now.d === d, label: shortWeekday(dt) + ' ' + arNum(dt.getDate()) };
    });
    return { w, isNow: !!now && now.w === w, days, walk: days.filter((d) => d.walk).length, water: days.filter((d) => d.water).length };
  });

  /** Old 'wdw' */
  protected move(delta: number): void {
    this.state.trackingWeek.set(Math.min(this.weeks(), Math.max(1, this.selected() + delta)));
  }
}

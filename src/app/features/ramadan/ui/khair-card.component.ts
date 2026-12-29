import { Component, computed, inject, input } from '@angular/core';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { RamadanStore } from '../data/ramadan.store';
import { ramadanDays } from '../domain/ramadan-calendar';
import { RamadanHadithComponent } from './hadith.component';
import { blurOnEnter, saveNumberField } from './number-field';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** "الخير في رمضان": charity, iftar for fasting people, umrah. Old: vRamadan (khair card) */
@Component({
  selector: 'section[appRmKhairCard]',
  host: { class: 'card rmkhair' },
  imports: [ZeroBadgeDirective, ArNumPipe, RamadanHadithComponent],
  template: `
    @let g = store.goals();
    @let d = day();
    <h2>الخير في رمضان</h2>
    <label class="fld"><span>صدقة {{ isToday() ? 'النهارده' : 'اليوم ده' }} (جنيه)</span><input class="jinp" type="text" inputmode="numeric"
      [value]="d.sd || ''" [placeholder]="g.sdt ? 'هدفك ' + g.sdt + ' جنيه' : 'المبلغ'" (change)="saveCharity($event)" (keydown.enter)="blur($event)"></label>
    <div class="rmq"><span>تفطير صائم {{ isToday() ? 'النهارده' : '' }}</span><button class="jb jm" aria-label="قلّل" [disabled]="!d.tf"
      (click)="store.addIftar(dayKey(), -1)">−</button><b>{{ d.tf || 0 | arNum }}</b><button class="jb" aria-label="زوّد"
      (click)="store.addIftar(dayKey(), 1)">+</button></div>
    <div class="kpis" style="margin-top:12px"><div><small>صدقة الشهر</small><span class="big">{{ monthCharity() | arNum }}</span> جنيه</div><div><small>فطّرت</small><span class="big">{{ monthIftar() | arNum }}</span>{{ g.tft ? ' من ' + (g.tft | arNum) : '' }} صائم</div></div>
    <div class="rmq"><span>عمرة في رمضان</span><button class="jb qlw" [class.on]="umrah()" [attr.aria-pressed]="umrah()"
      (click)="store.toggleUmrah(dayKey())">{{ umrah() ? '✓ اعتمرت' : 'اعتمرت؟' }}</button></div>
    <details appRmHadith="tafteer"></details><details appRmHadith="umrah"></details>
  `,
})
export class RamadanKhairCardComponent {
  /** The day shown on the page (kk in the old code). */
  readonly dayKey = input.required<string>();

  protected readonly store = inject(RamadanStore);
  protected readonly blur = blurOnEnter;

  protected readonly day = computed(() => this.store.rd(this.dayKey()));
  protected readonly isToday = computed(() => this.dayKey() === this.store.todayKey());
  private readonly days = computed(() => ramadanDays(this.store.info()!));
  /** Charity counts days up to today; iftar counts the whole month (as in the old code). */
  protected readonly monthCharity = computed(() =>
    this.days().filter((x) => x <= this.store.todayKey()).reduce((s, x) => s + (this.store.rd(x).sd || 0), 0),
  );
  protected readonly monthIftar = computed(() => this.days().reduce((s, x) => s + (this.store.rd(x).tf || 0), 0));
  protected readonly umrah = computed(() => this.days().some((x) => this.store.rd(x).um));

  protected saveCharity(e: Event): void {
    saveNumberField(this.store, this.dayKey(), 'sd', e);
  }
}

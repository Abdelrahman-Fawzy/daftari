import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { fromDayKey } from '../../../core/utils/date.utils';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { RamadanStore } from '../data/ramadan.store';
import { RAMADAN_WORDS, countText } from '../domain/ramadan-text';
import { RamadanCountdownComponent } from './countdown-box.component';
import { RamadanFastBoxComponent } from './fast-box.component';
import { RamadanKhatmaBoxComponent } from './khatma-box.component';

/** "١٧ فبراير" (old fD). */
const dayMonth = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });

/**
 * The Ramadan card on top of the Ramadan page and on the home page. Old: rmToday(k)
 * Show it only when RamadanStore.todayCardKind(k) is not null:
 *   @if (store.todayCardKind(k)) { <section appRamadanTodayCard [dayKey]="k"></section> }
 */
@Component({
  selector: 'section[appRamadanTodayCard]',
  host: { class: 'card rmc', '[style.grid-column]': "kind() === 'post' ? null : '1/-1'" },
  imports: [RouterLink, ArNumPipe, RamadanCountdownComponent, RamadanFastBoxComponent, RamadanKhatmaBoxComponent],
  template: `
    @let R = info();
    @switch (kind()) {
      @case ('pre') {
        <h2>رمضان جاي <small>{{ R.test ? 'وضع تجربة' : '' }}</small></h2>
        <p class="rmbig">فاضل {{ count(R.toStart, words.day) }} على رمضان</p>
        <p class="note">{{ startDate() }} إن شاء الله، حسب تقويم أم القرى.</p>
        <a class="btn" [class.ghost]="goalsSet()" routerLink="/ramadan">{{ goalsSet() ? 'شوف أهدافك لرمضان' : 'حط أهدافك لرمضان من دلوقتي' }}</a>
      }
      @case ('post') {
        @let S = store.shawwal()!;
        @let Q = store.qada()!;
        <h2>بعد رمضان</h2>
        @if (S.can) {
          <p><b>الست من شوال:</b> {{ S.n | arNum }} من ٦</p>
          @if (S.isEid) {
            <p class="note">النهارده يوم العيد، والصيام فيه حرام. كل سنة وانت طيب!</p>
          } @else {
            <button class="jb qlw" [class.on]="day().sw" [attr.aria-pressed]="!!day().sw"
                    (click)="store.toggleFlag(dayKey(), 'sw')">{{ day().sw ? '✓ صايم من الست' : 'صايم النهارده من الست؟' }}</button>
          }
        }
        @if (Q.left) {
          <p style="margin-top:10px"><b>القضاء:</b> فاضل عليك {{ count(Q.left, words.day) }}</p>
        }
        <a class="btn ghost" routerLink="/ramadan" style="margin-top:10px">التفاصيل</a>
      }
      @case ('ram') {
        <h2>رمضان كريم <small>يوم {{ n() | arNum }} من {{ R.len | arNum }}{{ R.test ? ' · تجربة' : '' }}</small></h2>
        <div class="rmtop">
          @if (isToday()) { <app-rm-countdown /> }
          <div appRmFastBox [dayKey]="dayKey()"></div>
        </div>
        <div appRmKhatmaBox [dayKey]="dayKey()"></div>
        <div class="rmq"><span>تفطير صائم</span><button class="jb jm" aria-label="قلّل" [disabled]="!day().tf"
          (click)="store.addIftar(dayKey(), -1)">−</button><b>{{ day().tf || 0 | arNum }}</b><button class="jb" aria-label="زوّد"
          (click)="store.addIftar(dayKey(), 1)">+</button></div>
        @if (night() >= 21 && night() <= R.len) {
          <p class="rmten" [class.odd]="oddNight()">{{ isToday() ? 'الليلة' : 'ليلة اليوم ده' }} ليلة {{ night() | arNum }}{{ oddNight() ? ' من الليالي الوترية، تحرّاها' : '' }} · اللهم إنك عفوٌّ تحب العفو فاعفُ عني</p>
        }
        <a class="btn ghost" routerLink="/ramadan" style="margin-top:10px">كل حاجة في رمضان</a>
      }
    }
  `,
})
export class RamadanTodayCardComponent {
  readonly dayKey = input.required<string>();

  protected readonly store = inject(RamadanStore);
  protected readonly words = RAMADAN_WORDS;
  protected readonly count = countText;

  protected readonly info = computed(() => this.store.info()!);
  protected readonly kind = computed(() => this.store.todayCardKind(this.dayKey()));
  protected readonly day = computed(() => this.store.rd(this.dayKey()));
  protected readonly isToday = computed(() => this.dayKey() === this.store.todayKey());
  protected readonly goalsSet = computed(() => !!this.store.goals().kh);
  protected readonly startDate = computed(() => dayMonth(fromDayKey(this.info().start)));
  protected readonly n = computed(() => this.store.dayNumber(this.dayKey()));
  /** Tonight is the night of the next day. */
  protected readonly night = computed(() => this.n() + 1);
  protected readonly oddNight = computed(() => this.night() >= 21 && this.night() <= this.info().len && this.night() % 2 === 1);
}

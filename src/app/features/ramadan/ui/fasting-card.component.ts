import { Component, computed, inject, input } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { RamadanStore } from '../data/ramadan.store';
import { ramadanDays } from '../domain/ramadan-calendar';
import { RAMADAN_WORDS, countText } from '../domain/ramadan-text';
import { RamadanHadithComponent } from './hadith.component';

/** "الصيام": a strip of the month's days; tap one to open it. Old: vRamadan (fasting card) */
@Component({
  selector: 'section[appRmFastingCard]',
  host: { class: 'card' },
  imports: [ArNumPipe, RamadanHadithComponent],
  template: `
    <h2>الصيام <small>{{ fasted() | arNum }} من {{ R().len | arNum }}</small></h2>
    <div class="rmstrip" [style.grid-template-columns]="columns()">
      @for (d of days(); track d.k) {
        <button [class]="d.cls" [disabled]="d.fut" [attr.aria-label]="d.label" (click)="store.openDay(d.k)">{{ d.n | arNum }}</button>
      }
    </div>
    <div class="leg"><span><i style="background:var(--teal2)"></i>صايم</span><span><i style="background:var(--goldfill)"></i>فاطر بعذر</span><span><i style="background:var(--soft)"></i>مش متسجّل</span></div>
    @if (qada().owed) {
      <p class="note">عليك {{ count(qada().owed, words.day) }} قضاء بعد رمضان.</p>
    }
    @if (unmarked()) {
      <p class="note">فيه {{ count(unmarked(), words.day) }} عدّوا من غير ما تعلّم عليهم. دوس على اليوم وعلّمه.</p>
    }
    <details appRmHadith="sawm"></details>
  `,
})
export class RamadanFastingCardComponent {
  /** The day shown on the page (kk in the old code). */
  readonly dayKey = input.required<string>();

  protected readonly store = inject(RamadanStore);
  protected readonly words = RAMADAN_WORDS;
  protected readonly count = countText;

  protected readonly R = computed(() => this.store.info()!);
  protected readonly qada = computed(() => this.store.qada()!);
  protected readonly columns = computed(() => `repeat(${Math.min(this.R().len, 15)},1fr)`);
  private readonly pastDays = computed(() => ramadanDays(this.R()).filter((x) => x <= this.store.todayKey()));
  protected readonly fasted = computed(() => this.pastDays().filter((x) => this.store.rd(x).f === 'y').length);
  protected readonly unmarked = computed(() => this.pastDays().filter((x) => !this.store.rd(x).f && x < this.store.todayKey()).length);

  protected readonly days = computed(() => {
    const tk = this.store.todayKey();
    return ramadanDays(this.R()).map((k, i) => {
      const f = this.store.rd(k).f, fut = k > tk;
      const cls = (f === 'y' ? 'y' : f === 'x' ? 'x' : fut ? 'fut' : '') + (k === this.dayKey() ? ' cur' : '');
      const label = `يوم ${arNum(i + 1)}: ${f === 'y' ? 'صايم' : f === 'x' ? 'فاطر بعذر' : 'مش متسجّل'}`;
      return { k, n: i + 1, fut, cls, label };
    });
  });
}

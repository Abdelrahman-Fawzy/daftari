import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SettingsService } from '../../../core/settings/settings.service';
import { arNum } from '../../../core/utils/number.utils';
import { RamadanStore } from '../data/ramadan.store';
import { QIYAM_LEVELS, RAMADAN_WORDS, countText } from '../domain/ramadan-text';
import { RamadanHadithComponent } from './hadith.component';

/** "التراويح والقيام": a square per night, coloured by the qiyam level. Old: vRamadan (taraweeh card) */
@Component({
  selector: 'section[appRmTaraweehCard]',
  host: { class: 'card' },
  imports: [RouterLink, RamadanHadithComponent],
  template: `
    <h2>التراويح والقيام <small>{{ count(prayed(), words.night) }}</small></h2>
    <div class="qls" [style.grid-template-columns]="columns()">
      @for (x of squares(); track x.i) {
        <i [class]="x.cls" [title]="x.title"></i>
      }
    </div>
    <p class="note">وصلت لهدفك ({{ goalName() }}) في {{ count(reachedGoal(), words.night) }}. التراويح بتتسجّل من قسم القيام.</p>
    @if (tonightKey() && settings.isMale()) {
      <div class="rmq"><span>تراويح الليلة في المسجد؟</span><button class="jb qlw" [class.on]="inMosque()" [attr.aria-pressed]="inMosque()"
        (click)="store.toggleFlag(tonightKey()!, 'trm')">{{ inMosque() ? '✓ في المسجد' : 'في المسجد؟' }}</button></div>
    }
    <a class="btn ghost" routerLink="/qiyam">سجّل قيام الليلة</a><details appRmHadith="qiyam"></details>
  `,
})
export class RamadanTaraweehCardComponent {
  protected readonly store = inject(RamadanStore);
  protected readonly settings = inject(SettingsService);
  protected readonly words = RAMADAN_WORDS;
  protected readonly count = countText;

  private readonly goalLevel = computed(() => this.store.goals().qlv || 1);
  protected readonly goalName = computed(() => QIYAM_LEVELS[this.goalLevel()][0].replace('من ', ''));
  protected readonly columns = computed(() => `repeat(${Math.min(this.store.info()!.len, 15)},1fr)`);
  protected readonly prayed = computed(() => this.store.nights().filter((x) => x.g.p).length);
  protected readonly reachedGoal = computed(() => this.store.nights().filter((x) => x.g.lv >= this.goalLevel()).length);

  /** Taraweeh in the mosque is saved on today, only during Ramadan. */
  protected readonly tonightKey = computed(() => (this.store.dayNumber(this.store.todayKey()) ? this.store.todayKey() : null));
  protected readonly inMosque = computed(() => !!this.store.rd(this.tonightKey() ?? '').trm);

  protected readonly squares = computed(() =>
    this.store.nights().map((x) => ({
      i: x.i,
      cls: x.g.p ? 'l' + x.g.lv : '',
      title: `ليلة ${arNum(x.i)}: ${x.g.p ? (x.g.a ? arNum(x.g.a) + ' آية' : 'قمت') + (x.m ? ' · في المسجد' : '') : x.fut ? 'لسه' : 'من غير قيام'}`,
    })),
  );
}

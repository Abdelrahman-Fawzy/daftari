import { Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { arNum, percent } from '../../../core/utils/number.utils';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { RamadanStore } from '../data/ramadan.store';
import { khatmaProgress, surahsOnPage } from '../domain/ramadan-progress';
import { RAMADAN_WORDS, countText } from '../domain/ramadan-text';
import { blurOnEnter, saveNumberField } from './number-field';

/** The five "after prayer" chips. */
const AFTER_PRAYERS: Array<[string, string]> = [['f', 'الفجر'], ['z', 'الظهر'], ['a', 'العصر'], ['m', 'المغرب'], ['i', 'العشاء']];

/**
 * Today's khatma portion, split after the five prayers; `full` adds the overall progress.
 * Old: rmKhBox(R, k, full)
 */
@Component({
  selector: 'div[appRmKhatmaBox]',
  host: { class: 'rmkh' },
  imports: [ArNumPipe],
  template: `
    @let K = khatma();
    <div class="rmkhh"><b>ورد اليوم: {{ count(K.tgt, words.page) }}</b><span>{{ K.today | arNum }} / {{ K.tgt | arNum }}</span></div>
    <div class="bar"><span style="background:var(--goldfill)" [style.width.%]="todayPct()"></span></div>
    <p class="note" style="margin:6px 0">يعني حوالي {{ count(K.per, words.page) }} بعد كل صلاة:</p>
    <div class="rmwp">
      @for (p of prayers; track p[0]) {
        <button class="chip" [class.on]="K.wp[p[0]]" [attr.aria-pressed]="!!K.wp[p[0]]"
                (click)="store.toggleAfterPrayer(dayKey(), p[0], K.per)">{{ K.wp[p[0]] ? '✓ ' : '' }}بعد {{ p[1] }}</button>
      }
    </div>
    <label class="fld" style="margin-top:8px"><span>أو اكتب قريت كام صفحة النهارده</span><input class="jinp" type="text" inputmode="numeric"
      [value]="K.today || ''" placeholder="عدد الصفحات" (change)="save($event)" (keydown.enter)="blur($event)"></label>
    @if (full()) {
      <p class="rmpos">{{ overall() }}</p><div class="bar"><span [style.width.%]="K.pct"></span></div>
    }
  `,
})
export class RamadanKhatmaBoxComponent {
  readonly dayKey = input.required<string>();
  readonly full = input(false, { transform: booleanAttribute });

  protected readonly store = inject(RamadanStore);
  protected readonly prayers = AFTER_PRAYERS;
  protected readonly words = RAMADAN_WORDS;
  protected readonly count = countText;
  protected readonly blur = blurOnEnter;

  protected readonly khatma = computed(() => khatmaProgress(this.store.info()!, this.dayKey(), this.store.goals(), this.store.reader));
  protected readonly todayPct = computed(() => Math.min(100, percent(this.khatma().today, this.khatma().tgt)));

  /** "الختمة ١ من ١ · وصلت لصفحة ٤٠ (البقرة) · قريت ٤٠ من ٦٠٤ صفحة (٧٪)" */
  protected readonly overall = computed(() => {
    const K = this.khatma();
    const reached = K.done ? ` · وصلت لصفحة ${arNum(K.pos)}${K.pos ? ' (' + surahsOnPage(K.pos) + ')' : ''}` : '';
    return `الختمة ${arNum(K.khN)} من ${arNum(K.kh)}${reached} · قريت ${arNum(K.done)} من ${arNum(K.tot)} صفحة (${arNum(K.pct)}٪)`;
  });

  protected save(e: Event): void {
    saveNumberField(this.store, this.dayKey(), 'pg', e);
  }
}

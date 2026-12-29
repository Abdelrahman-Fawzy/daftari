import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { fromDayKey, todayKey, addDays, toDayKey } from '../../../core/utils/date.utils';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { QiyamRepository } from '../data/qiyam.repository';
import { QiyamUiState } from '../data/qiyam-ui.state';
import { DESCENT_HADITH, LEVELS_HADITH, headText, meterWidth, nextLevelText, runText, shortDay, toInt } from '../domain/qiyam';
import { QiyamCalcComponent } from './qiyam-calc.component';

/**
 * The qiyam card: night switch, level meter, verses / rakaat / witr, calculator,
 * run, night times and hadith. Old: qlCard(k, full)
 *   <section appQiyamCard [dayKey]="k" [full]="true"></section>
 * full = on the qiyam page; otherwise (home) it links to the page.
 */
@Component({
  selector: 'section[appQiyamCard]',
  host: { class: 'card qlc' },
  imports: [ArNumPipe, RouterLink, QiyamCalcComponent],
  template: `
    <h2>{{ full() ? 'سجّل قيامك' : 'قيام الليل' }} <small>{{ nightName() }}</small></h2>
    @if (sel(); as s) {
      <div class="seg qlt" role="tablist" aria-label="أنهي ليلة"><button role="tab" [attr.aria-selected]="s === 'y'" [class]="s === 'y' ? 'on' : ''" (click)="ui.night.set('y')">امبارح بالليل</button><button role="tab" [attr.aria-selected]="s === 't'" [class]="s === 't' ? 'on' : ''" (click)="ui.night.set('t')">الليلة دي</button></div>
    }
    <p class="qlh" [class.on]="!!g().lv">{{ head() }}</p>
    <div class="qlm" role="img" [attr.aria-label]="(g().a | arNum) + ' آية'"><span [style.width]="meter()"></span><i style="inset-inline-start:33.33%"></i><i style="inset-inline-start:66.66%"></i></div>
    <div class="qlml"><span [class]="g().a >= 10 ? 'on' : ''">غير غافل<small>١٠</small></span><span [class]="g().a >= 100 ? 'on' : ''">قانت<small>١٠٠</small></span><span [class]="g().a >= 1000 ? 'on' : ''">مقنطر<small>١٠٠٠</small></span></div>
    <p class="note qlnx">{{ next() }}</p>
    <div class="qlf"><label class="fld"><span>صليت بكام آية؟</span><input class="jinp qlin" type="text" inputmode="numeric" autocomplete="off" [value]="g().a || ''" placeholder="اكتب عدد الآيات" (change)="setAyat($event)" (keydown.enter)="$event.preventDefault(); blur($event)"></label>
      <div class="fld"><span>ركعات القيام</span><div class="qlr"><button class="jb jm" aria-label="قلّل ركعتين" [disabled]="!g().r" (click)="repo.addRakaat(nk(), -1)">−</button><b aria-live="polite">{{ g().r | arNum }}</b><button class="jb" aria-label="زوّد ركعتين" (click)="repo.addRakaat(nk(), 1)">+</button></div></div>
      <div class="fld"><span>الوتر</span><button class="jb qlw" [class.on]="g().w" [attr.aria-pressed]="g().w" (click)="repo.toggleWitr(nk())">{{ g().w ? '✓ أوترت' : 'أوترت؟' }}</button></div></div>
    @if (g().p) {
      <button class="btn ghost qlclr" (click)="repo.clear(nk())">امسح قيام الليلة دي</button>
    }
    <details appQiyamCalc [nightKey]="nk()" [night]="g()"></details>
    <p class="qlrun">{{ run() }}</p>
    <div class="qltm" aria-label="مواعيد الليلة"><div><small>نص الليل</small><b>{{ times().mid }}</b></div><div class="on"><small>الثلث الأخير</small><b>{{ times().third }}</b></div><div><small>الفجر</small><b>{{ times().fajr }}</b></div></div>
    @if (!full()) {
      <a class="btn ghost" routerLink="/qiyam">آخر ٣٠ ليلة وإحصائيات الشهر</a>
    }
    <details class="jsrc"><summary>الحديث</summary><p>{{ hadith1[0] }}</p><small>{{ hadith1[1] }}</small><p>{{ hadith2[0] }}</p><small>{{ hadith2[1] }}</small></details>
  `,
})
export class QiyamCardComponent {
  /** The day shown (calendar day). */
  readonly dayKey = input.required<string>();
  readonly full = input(false);

  protected readonly repo = inject(QiyamRepository);
  protected readonly ui = inject(QiyamUiState);
  protected readonly hadith1 = LEVELS_HADITH;
  protected readonly hadith2 = DESCENT_HADITH;

  /** On today the user picks last night / tonight; null = no switch. Old: qlNight().sel */
  protected readonly sel = computed(() => {
    if (this.dayKey() !== todayKey()) return null;
    return this.ui.night() ?? (this.repo.beforeMaghribNow() ? 'y' : 't');
  });

  /** The night key that is recorded. Old: qlNight().nk */
  protected readonly nk = computed(() =>
    this.sel() === 'y' ? toDayKey(addDays(fromDayKey(this.dayKey()), -1)) : this.dayKey(),
  );

  protected readonly g = computed(() => this.repo.night(this.nk()));
  protected readonly nightName = computed(() => {
    const s = this.sel();
    return s ? (s === 'y' ? 'ليلة امبارح' : 'الليلة دي') : 'ليلة ' + shortDay(fromDayKey(this.nk()));
  });
  protected readonly head = computed(() => headText(this.g()));
  protected readonly next = computed(() => nextLevelText(this.g()));
  protected readonly meter = computed(() => meterWidth(this.g().a));
  protected readonly run = computed(() => runText(this.repo.run()));
  protected readonly times = computed(() => this.repo.times(this.nk()));

  /** Typed verses: digits only, empty = 0. */
  protected setAyat(e: Event): void {
    const box = e.target as HTMLInputElement;
    const v = toInt(String(box.value).replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[^0-9]/g, '')) || 0;
    this.repo.setAyat(this.nk(), v);
    // Show the saved number even when it did not change (e.g. letters typed).
    box.value = String(this.g().a || '');
  }

  protected blur(e: Event): void {
    (e.target as HTMLElement).blur();
  }
}

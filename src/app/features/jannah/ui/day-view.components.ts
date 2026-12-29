import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SettingsService } from '../../../core/settings/settings.service';
import { formatDay, fromDayKey, todayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { VIEW_NAMES, ViewId } from '../../../layout/navigation.service';
import { JannahService } from '../data/jannah.service';
import { DHIKR_DEEDS, MARK_DEEDS } from '../domain/jannah-deeds';
import { QIYAM_LEVEL_NAMES, gardenParts } from '../domain/jannah-wording';
import { DhikrTileComponent } from './dhikr-tile.component';
import { HadithSourceComponent, hasSource } from './hadith-source.component';
import { ItemIconComponent } from './item-icon.component';
import { LegendComponent } from './legend.component';

/**
 * The four cards of the "day" tab of ابني جنتك (old vJannah when jVw==='d').
 * Each is a <section class="card"> so the grid layout stays as before.
 */

/** "جنتك النهارده": what the day earned, in words and counts. */
@Component({
  selector: 'section[appJannahGardenCard]',
  imports: [LegendComponent],
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    <h2>{{ isToday() ? 'جنتك النهارده' : 'جنتك يوم ' + dayName() }}</h2>
    @if (empty()) {
      <p class="jsen">لسه ما سجّلتش حاجة. أول تسبيحة بشجرة في الجنة إن شاء الله.</p>
    } @else {
      <p class="jsen">اللي كسبته {{ isToday() ? 'النهارده' : 'في اليوم ده' }} إن شاء الله:</p>
    }
    <app-jannah-legend [totals]="totals()" />
  `,
})
export class GardenCardComponent {
  readonly dayKey = input.required<string>();
  private readonly jannah = inject(JannahService);

  protected readonly isToday = computed(() => this.dayKey() === todayKey());
  protected readonly dayName = computed(() => formatDay(fromDayKey(this.dayKey())));
  protected readonly totals = computed(() => this.jannah.dayTotals(this.dayKey()));
  protected readonly empty = computed(() => !gardenParts(this.totals()).length);
}

/** "الأذكار": every counted dhikr. */
@Component({
  selector: 'section[appJannahDhikrCard]',
  imports: [DhikrTileComponent],
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    <h2>الأذكار <small>اكتب العدد أو دوس +١</small></h2>
    <div class="jcs">
      @for (D of deeds; track D.id) {
        <div appJannahTile [deed]="D" [dayKey]="dayKey()"></div>
      }
    </div>
  `,
})
export class DhikrCardComponent {
  readonly dayKey = input.required<string>();
  protected readonly deeds = DHIKR_DEEDS;
}

/** "أعمال اليوم": deeds you tick. */
@Component({
  selector: 'section[appJannahDeedsCard]',
  imports: [ItemIconComponent, HadithSourceComponent],
  host: { class: 'card' },
  template: `
    <h2>أعمال اليوم <small>علّم اللي عملته</small></h2>
    <div class="jxs">
      @for (D of deeds; track D.id) {
        <div class="jx">
          <button [class.on]="jannah.isDone(dayKey(), D.id)" [attr.aria-pressed]="jannah.isDone(dayKey(), D.id)"
                  (click)="jannah.toggleDeed(dayKey(), D.id)"><svg [appJannahIcon]="D.it"></svg><span><b>{{ D.n }}</b><small>{{ D.rw }}</small></span><i class="jck" aria-hidden="true">✓</i></button>
          @if (D.tx) {<p class="jtx">{{ D.tx }}</p>}
          @if (hasSource(D.s || D.id)) {<details [appJannahSource]="D.s || D.id"></details>}
        </div>
      }
    </div>
  `,
})
export class DeedsCardComponent {
  readonly dayKey = input.required<string>();
  protected readonly jannah = inject(JannahService);
  protected readonly deeds = MARK_DEEDS;
  protected readonly hasSource = hasSource;
}

/** One line of "بتتحسب لوحدها" (old auto array: [id, name, reward, done, status, page]). */
interface AutoLine { id: string; n: string; rw: string; ok: boolean; st: string; v: ViewId; }

/** "بتتحسب لوحدها": deeds counted from the prayer, qiyam, Quran and Ramadan sections. */
@Component({
  selector: 'section[appJannahAutoCard]',
  imports: [RouterLink, HadithSourceComponent],
  host: { class: 'card' },
  template: `
    <h2>بتتحسب لوحدها <small>من صلاتك وقرآنك</small></h2>
    <ul class="jau">
      @for (a of lines(); track a.id) {
        <li [class]="a.ok ? 'on' : ''"><i aria-hidden="true">{{ a.ok ? '✓' : '' }}</i><span><b>{{ a.n }}</b><small>{{ a.rw }}{{ a.st ? ' · ' + a.st : '' }}</small>@if (hasSource(a.id)) {<details [appJannahSource]="a.id"></details>}</span><a [routerLink]="'/' + a.v" [attr.aria-label]="'روح ل' + names[a.v]">‹</a></li>
      }
    </ul>
  `,
})
export class AutoCardComponent {
  readonly dayKey = input.required<string>();
  private readonly jannah = inject(JannahService);
  private readonly settings = inject(SettingsService);
  protected readonly hasSource = hasSource;
  protected readonly names = VIEW_NAMES;

  /** Same list and order as the old app; some lines show only when their section is on. */
  protected readonly lines = computed<AutoLine[]>(() => {
    const k = this.dayKey(), A = this.jannah.autoDeeds(k), on = (id: Parameters<SettingsService['isSectionOn']>[0]) => this.settings.isSectionOn(id);
    const out: AutoLine[] = [
      { id: 'rwt', n: 'السنن الرواتب ١٢ ركعة', rw: 'بيت في الجنة', ok: A.rwt >= 12, st: `${arNum(A.rwt)} من ١٢ ركعة`, v: 'prayer' },
    ];
    if (this.settings.isMale())
      out.push({ id: 'msj', n: 'الصلاة في المسجد', rw: 'نُزُل في الجنة لكل صلاة', ok: A.msj > 0, st: `${arNum(A.msj)} من ٥`, v: 'prayer' });
    out.push({ id: 'brd', n: 'الفجر والعصر (البَرْدَين)', rw: 'علامة: «دخل الجنة»', ok: A.brd, st: '', v: 'prayer' });
    if (this.jannah.isRamadanDay(k))
      out.push({ id: 'rmsawm', n: 'صيام رمضان', rw: '«غُفر له ما تقدّم من ذنبه»', ok: this.jannah.fastedRamadan(k), st: '', v: 'ramadan' });
    if (on('qiyam'))
      out.push({
        id: 'qlm', n: 'قيام الليل', rw: A.qlv ? 'اتكتبت ' + QIYAM_LEVEL_NAMES[A.qlv] : 'بعشر آيات تتكتب من غير الغافلين',
        ok: A.qlp, st: A.qla ? arNum(A.qla) + ' آية' : '', v: 'qiyam',
      });
    out.push({ id: 'azk', n: 'التسبيح بعد الصلاة', rw: 'خطاياك تتحط ولو مثل زبد البحر', ok: A.azk > 0, st: `${arNum(A.azk)} من ٥`, v: 'prayer' });
    if (on('quran'))
      out.push({ id: 'qrn', n: 'قراءة القرآن', rw: 'بكل حرف ١٠ حسنات', ok: A.qp > 0, st: A.qp ? `حوالي ${arNum(A.qp)} صفحة` : '', v: 'quran' });
    return out;
  });
}

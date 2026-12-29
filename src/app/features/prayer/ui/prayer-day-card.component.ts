import { Component, computed, inject, input, signal } from '@angular/core';
import { SettingsService } from '../../../core/settings/settings.service';
import { fromDayKey, todayKey } from '../../../core/utils/date.utils';
import { percent } from '../../../core/utils/number.utils';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { NaflService } from '../data/nafl.service';
import { PrayerDayService } from '../data/prayer-day.service';
import { PrayerHistoryService } from '../data/prayer-history.service';
import { PrayerLocationService } from '../data/prayer-location.service';
import { QadaService } from '../data/qada.service';
import { calcPrayerTimes, formatClock } from '../domain/prayer-times';
import {
  PRAYERS, PrayerId, SUNNAH, TIMING_LABELS, inMosque, mosqueCount, naflDone, prayedCount, rakahText, sunnahDone, sunnahRakahs,
} from '../domain/prayer.rules';
import { PrayerTimesBarComponent } from './prayer-times-bar.component';
import { QadaRowComponent } from './qada-row.component';

/**
 * Old: pTodayCard(k). The day's five prayers, mosque, quality, sunnah, nafl, qada and
 * (for women) the excuse row.   <section appPrayerDayCard [dayKey]="k"></section>
 */
@Component({
  selector: 'section[appPrayerDayCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  imports: [ArNumPipe, PrayerTimesBarComponent, QadaRowComponent],
  template: `
    <h2>الصلاة <small>{{ prayed() | arNum }} من ٥{{ male() ? ' · ' + (mosque() | arNum) + ' في المسجد' : '' }}</small></h2>
    @if (isToday()) {
      <div appPrayerTimesBar></div>
    }
    <div class="pr">
      @for (r of rows(); track r.p) {
        <div class="pc" [class.op]="open() === r.p">
          <button [class.on]="r.on" [class.mq]="r.mq" [attr.aria-pressed]="r.on" (click)="toggle(r.p, r.on)"><i></i>{{ r.n }}<small class="ptm">{{ r.time }}</small></button>
          <button type="button" class="pcx" [attr.aria-expanded]="open() === r.p" [attr.aria-label]="'سنن وتفاصيل ' + r.n" (click)="open.set(open() === r.p ? null : r.p)"><span>{{ r.summary || 'السنن والتفاصيل' }}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></button>
          @if (male()) {
            <button class="mb" [class.on]="r.mq" [attr.aria-pressed]="r.mq" [attr.aria-label]="r.n + ' في المسجد'" (click)="day.toggleMosque(dayKey(), r.p)">في المسجد</button>
          }
          @if (r.on) {
            <!-- Old: pq(d,p,k): timing, azkar, takbeer and khushu -->
            <button [class]="'pqt ' + r.tm" [attr.aria-label]="'الوقت: ' + (timingLabel(r.tm) || 'مش محدد')" (click)="day.cycleTiming(dayKey(), r.p)">{{ timingLabel(r.tm) || 'الوقت؟' }}</button>
            <div class="pqr">
              <button class="pqb" [class.on]="r.az" [attr.aria-pressed]="r.az" title="أذكار بعد الصلاة" (click)="day.toggleQuality(dayKey(), r.p, 'az')">أذكار</button>
              @if (r.mq) {
                <button class="pqb" [class.on]="r.tk" [attr.aria-pressed]="r.tk" title="لحقت تكبيرة الإحرام" (click)="day.toggleQuality(dayKey(), r.p, 'tk')">تكبيرة</button>
              }
              <button class="pqb kh" [attr.aria-label]="'الخشوع ' + (r.kh | arNum) + ' من ٣'" title="الخشوع" (click)="day.cycleKhushu(dayKey(), r.p)">{{ stars(r.kh) }}</button>
            </div>
          }
          @for (s of r.sunnah; track s.id) {
            <button class="sb" [class.on]="s.on" [attr.aria-pressed]="s.on" [attr.aria-label]="'سنة ' + s.w + ' ' + r.n + '، ' + s.rk" (click)="day.toggleSunnah(dayKey(), s.id)"><b>{{ s.on ? '✓' : '' }}</b>{{ s.w }} {{ s.r | arNum }}</button>
          } @empty {
            <span class="sb0">مفيش راتبة</span>
          }
        </div>
      }
    </div>
    <div class="rw"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>السنن الرواتب</b><span>{{ sunnahR() | arNum }} من ١٢ ركعة</span></div><div class="bar"><span [style.width.%]="sunnahPct()" style="background:var(--goldfill)"></span></div></div>
    <div class="rw"><b>النوافل</b>
      <div class="pr nt">
        @for (x of nafl(); track x.id) {
          <button class="sb" data-u [class.on]="x.on" [attr.aria-pressed]="x.on" (click)="day.toggleNafl(dayKey(), x.id)"><b>{{ x.on ? '✓' : '' }}</b>{{ x.name }}@if (x.streak) {<small>{{ x.streak | arNum }} يوم ورا بعض</small>}</button>
        }
      </div>
      <!-- Old: nrRow(d,k): rakahs of the nafl prayed today -->
      @if (naflOn().length) {
        <div class="nrr">
          @for (x of naflOn(); track x.id) {
            <div class="qdc"><span data-u>{{ x.name }}<small>ركعات</small></span><button class="btn ghost" aria-label="قلّل" (click)="day.changeNaflRakahs(dayKey(), x.id, -1)">−</button><b>{{ x.rakahs | arNum }}</b><button class="btn ghost" aria-label="زوّد" (click)="day.changeNaflRakahs(dayKey(), x.id, 1)">+</button></div>
          }
        </div>
      }
      @if (!nafl().length) {
        <p class="note">ضيف النوافل اللي بتصليها من فاصل «الشهر» فوق.</p>
      }
    </div>
    @if (qada.info().tot) {
      <div appQadaRow [dayKey]="dayKey()"></div>
    }
    @if (!male()) {
      <!-- Old: exRow(k) -->
      <div class="rmq exr"><span>معذورة النهارده؟<small>اليوم ده الصلاة مش هتتحسب في نسبته</small></span><button class="jb qlw" [class.on]="excused()" [attr.aria-pressed]="excused()" (click)="day.toggleExcused(dayKey())">{{ excused() ? '✓ معذورة' : 'معذورة؟' }}</button></div>
    }
    <p class="note">دوس على الصلاة لما تصليها، وهتفتح سننها وتفاصيلها تعلّم اللي عملته.</p>
  `,
})
export class PrayerDayCardComponent {
  readonly dayKey = input.required<string>();

  protected readonly day = inject(PrayerDayService);
  protected readonly qada = inject(QadaService);
  private readonly settings = inject(SettingsService);
  private readonly naflList = inject(NaflService);
  private readonly history = inject(PrayerHistoryService);
  private readonly loc = inject(PrayerLocationService);

  protected readonly male = this.settings.isMale;
  private readonly d = computed(() => this.day.get(this.dayKey()));
  protected readonly isToday = computed(() => this.dayKey() === todayKey());
  protected readonly prayed = computed(() => prayedCount(this.d()));
  protected readonly mosque = computed(() => mosqueCount(this.d(), this.male()));
  protected readonly sunnahR = computed(() => sunnahRakahs(this.d()));
  protected readonly sunnahPct = computed(() => percent(this.sunnahR(), 12));
  protected readonly excused = computed(() => this.day.isExcused(this.dayKey()));

  /** On phones a prayer's sunnah and details are folded, and only one prayer is open at a time. */
  protected readonly open = signal<PrayerId | null>(null);

  /** Marking a prayer opens its details, ready for the mosque and sunnah. */
  protected toggle(p: PrayerId, wasOn: boolean): void {
    this.day.togglePrayer(this.dayKey(), p);
    this.open.set(wasOn ? null : p);
  }

  protected readonly rows = computed(() => {
    const d = this.d(), male = this.male(), dt = fromDayKey(this.dayKey());
    const times = calcPrayerTimes(dt, this.loc.location());
    return PRAYERS.map(([p, n]) => ({
      p, n,
      on: !!d.p?.[p],
      mq: inMosque(d, p, male),
      summary: [
        inMosque(d, p, male) && 'في المسجد',
        !!d.p?.[p] && this.timingLabel(d.tm?.[p] ?? ''),
        !!d.p?.[p] && !!d.az?.[p] && 'أذكار',
        ...SUNNAH[p as PrayerId].map(([id, w]) => sunnahDone(d, id) && 'سنة ' + w),
      ].filter(Boolean).join(' · '),
      time: formatClock(times[p], dt),
      tm: (d.tm?.[p] ?? '') as string,
      az: !!d.az?.[p],
      tk: !!d.tk?.[p],
      kh: d.kh?.[p] || 0,
      sunnah: SUNNAH[p as PrayerId].map(([id, w, r]) => ({ id, w, r, rk: rakahText(r), on: sunnahDone(d, id) })),
    }));
  });

  protected readonly nafl = computed(() => {
    const d = this.d();
    return this.naflList.list().map((x) => ({
      ...x,
      on: naflDone(d, x.id),
      streak: this.history.naflStreak(x.id),
      rakahs: d.nr?.[x.id] || 0,
    }));
  });
  protected readonly naflOn = computed(() => this.nafl().filter((x) => x.on));

  protected timingLabel(tm: string): string {
    return (TIMING_LABELS as Record<string, string>)[tm] ?? '';
  }

  protected stars(kh: number): string {
    return '★'.repeat(kh) + '☆'.repeat(3 - kh);
  }
}

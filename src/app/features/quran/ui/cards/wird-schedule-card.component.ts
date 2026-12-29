import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { fromDayKey, todayKey } from '../../../../core/utils/date.utils';
import { arNum } from '../../../../core/utils/number.utils';
import { QuranService } from '../../data/quran.service';
import { dayLabel } from '../../domain/mushaf';
import { Wird, WirdKind } from '../../domain/wird-schedule';
import { QuranUiState } from '../quran-ui.state';
import { QuranKhatmaEndComponent } from '../today/khatma-end.component';
import { QuranMissedWirdsComponent } from '../today/missed-wirds.component';

/** "جدول الأوراد": the review's or the tilawa's missed, today's, coming and finished wirds. */
@Component({
  selector: 'section[appQuranWirdScheduleCard]',
  imports: [NgTemplateOutlet, QuranMissedWirdsComponent, QuranKhatmaEndComponent],
  host: { id: 'qsched', class: 'card', style: 'grid-column:1/-1' },
  template: `
    <h2>جدول الأوراد <small>اللي فات واللي جاي</small></h2>
    @if (kinds().length > 1) {
      <div class="seg">
        @for (x of kinds(); track x) {
          <button [class.on]="x === kind()" [attr.aria-pressed]="x === kind()" (click)="choose(x)">{{ x === 'review' ? 'المراجعة' : 'التلاوة' }}</button>
        }
      </div>
    }
    @if (view(); as v) {
      <div [appQuranKhatmaEnd]="kind()"></div>
      @if (v.missed.length) {
        <h3 class="sh3">فاتك <span class="late">({{ ar(v.missed.length) }})</span></h3>
        <div [appQuranMissedWirds]="v.missed"></div>
      }
      @if (v.today; as w) {
        <h3 class="sh3">النهارده</h3>
        <ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ $implicit: w }" />
      }
      @if (!v.stopped) {
        <h3 class="sh3">الجاي {{ v.next.length ? '(' + ar(v.next.length) + ')' : '' }}</h3>
      }
      @for (w of shownNext(); track w.day) {
        <ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ $implicit: w }" />
      } @empty {
        @if (!v.stopped) {<p class="note">ده آخر ورد في الختمة دي.</p>}
      }
      @if (v.next.length > first) {
        <button class="btn ghost" style="margin-top:8px" [attr.aria-expanded]="all()" (click)="all.set(!all())">{{ all() ? 'اعرض أول ' + ar(first) + ' بس' : 'اعرض الباقي (' + ar(v.next.length - first) + ')' }}</button>
      }
      @if (v.khatma && !v.stopped) {
        <p class="note">لما تختم، الختمة اللي بعدها مش هتبدأ غير لما تقول.</p>
      }
      @if (v.note) {
        <p class="note">{{ v.note }}</p>
      }
      @if (v.done.length) {
        <details class="qdt"><summary>اللي خلصته ({{ ar(v.done.length) }})</summary>
          @for (w of v.done; track w.day) {
            <ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ $implicit: w }" />
          }
        </details>
      }
    } @else {
      <div class="empty">لسه مفيش محفوظ نعمله جدول مراجعة. علّم اللي إنت حافظه وهيظهر هنا.</div>
    }

    <ng-template #row let-w>
      <div class="qmr" [class.wdn]="w.status === 'done'">
        <p class="qtx"><b>{{ label(w.day) }}</b><br>{{ w.text }}</p>
        @if (w.canMark) {
          <button class="btn ghost qdone" [class.on]="w.status === 'done'" [attr.aria-pressed]="w.status === 'done'"
            [attr.aria-label]="'ورد ' + label(w.day) + ' خلص'" [title]="w.status === 'done' ? 'دوس لو علّمته بالغلط' : ''" (click)="toggle(w)">{{ w.status === 'done' ? '✓ خلص' : 'خلصته' }}</button>
        }
      </div>
    </ng-template>
  `,
})
export class QuranWirdScheduleCardComponent {
  protected readonly quran = inject(QuranService);
  private readonly ui = inject(QuranUiState);
  protected readonly ar = arNum;
  protected readonly label = (k: string) => dayLabel(fromDayKey(k));

  /** Coming wirds shown before "اعرض الباقي". */
  protected readonly first = 7;
  protected readonly all = signal(false);

  protected readonly kinds = computed<WirdKind[]>(() => (this.quran.config()?.tl ? ['review', 'tilawa'] : ['review']));
  protected readonly kind = computed<WirdKind>(() => (this.kinds().includes(this.ui.scheduleKind()) ? this.ui.scheduleKind() : 'review'));

  protected readonly view = computed(() => {
    const s = this.quran.schedule(this.kind());
    if (!s) return null;
    // By date, so a wird keeps its place when it is marked. Past ones are done here or missed above.
    const tk = todayKey();
    return {
      missed: s.missed, today: s.round.find((w) => w.day === tk), next: s.round.filter((w) => w.day > tk),
      done: s.round.filter((w) => w.day < tk && w.status === 'done'), khatma: s.khatma, stopped: !!this.quran.stoppedKhatma(this.kind()), note: s.note,
    };
  });
  protected readonly shownNext = computed(() => {
    const next = this.view()?.next ?? [];
    return this.all() ? next : next.slice(0, this.first);
  });

  /** "خلصته" / "✓ خلص" */
  protected toggle(w: Wird): void {
    if (w.status === 'done') { this.quran.unmarkWird(w); return; }
    this.quran.markWird(w, this.ui.picked());
    this.ui.clearPicked(w.pages);
  }

  protected choose(kind: WirdKind): void {
    this.ui.scheduleKind.set(kind);
    this.all.set(false);
  }
}

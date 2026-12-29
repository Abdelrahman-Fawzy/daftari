import { Component, computed, inject, signal } from '@angular/core';
import { arNum } from '../../../../core/utils/number.utils';
import { QuranService } from '../../data/quran.service';
import { pageSurahNames } from '../../domain/mushaf';
import { isWeak } from '../../domain/review-plan';
import { QuranUiState } from '../quran-ui.state';
import { QuranPageDetailComponent } from './page-detail.component';

/** "صفحات بتتعبك": the hardest pages (10, then all of them on demand), and the open page's details (old qrWeakCard). */
@Component({
  selector: 'section[appQuranWeakPagesCard]',
  imports: [QuranPageDetailComponent],
  host: { class: 'card' },
  template: `
    <h2>صفحات بتتعبك <small>{{ rows().length ? summary() : 'من تقييمك في المراجعة' }}</small></h2>
    @for (w of shown(); track w.p) {
      <button class="qwr" (click)="open(w.p, $event)"><b>صفحة {{ ar(w.p) }}</b><span>{{ w.surahs }}@if (w.note) { · <i data-u>{{ w.note }}</i>}</span><small>@if (w.weak) {<span class="late">محتاجة تثبيت</span> · }نسيت {{ ar(w.miss) }} · غلطات {{ ar(w.bad) }}</small></button>
    } @empty {
      <div class="empty">لسه مفيش. لما تقيّم مراجعتك وتعلّم صفحة «فيها غلطات» أو «نسيتها»، هتظهر هنا عشان تركّز عليها.</div>
    }
    @if (rows().length > first) {
      <button class="btn ghost" style="margin-top:10px" [attr.aria-expanded]="all()" (click)="all.set(!all())">{{ all() ? 'اعرض أول ' + ar(first) + ' بس' : 'اعرض الباقي (' + ar(rows().length - first) + ')' }}</button>
    }
    @if (ui.openPage()) {
      <div appQuranPageDetail></div>
    }
  `,
})
export class QuranWeakPagesCardComponent {
  protected readonly quran = inject(QuranService);
  protected readonly ui = inject(QuranUiState);
  protected readonly ar = arNum;

  /** Rows shown before "اعرض الباقي". */
  protected readonly first = 10;
  protected readonly all = signal(false);
  protected readonly shown = computed(() => (this.all() ? this.rows() : this.rows().slice(0, this.first)));

  /** "ظاهر ١٠ من ٣١ · ٢٨ محتاجة تثبيت" */
  protected readonly summary = computed(() => {
    const n = this.rows().length, weak = this.rows().filter((w) => w.weak).length;
    return `ظاهر ${arNum(this.shown().length)} من ${arNum(n)}${weak ? ` · ${arNum(weak)} محتاجة تثبيت` : ''}`;
  });

  /** Pages that need fixing first, then the hardest. */
  protected readonly rows = computed(() => {
    const C = this.quran.index();
    return C.mem
      .filter((p) => { const o = C.P[p]; return (o.miss || 0) + (o.bad || 0) > 0 || !!o.note; })
      .map((p) => {
        const o = C.P[p];
        return {
          p, note: o.note || '', weak: isWeak(o), miss: o.miss || 0, bad: o.bad || 0, surahs: pageSurahNames(p),
          sc: (o.miss || 0) * 3 + (o.bad || 0) - (o.ok || 0) * 0.3 + (isWeak(o) ? 5 : 0),
        };
      })
      .sort((a, b) => +b.weak - +a.weak || b.sc - a.sc);
  });

  /** Old 'qrp': open the page and bring its details into view. */
  protected open(p: number, e: Event): void {
    this.ui.openPage.set(p);
    const inside = (e.target as HTMLElement).closest('.qdet');
    setTimeout(() => { if (!inside) document.getElementById('qdet')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  }
}

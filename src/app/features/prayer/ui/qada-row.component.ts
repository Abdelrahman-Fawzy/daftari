import { Component, computed, inject, input } from '@angular/core';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { PrayerDayService } from '../data/prayer-day.service';
import { QadaService } from '../data/qada.service';

/**
 * Old: qRow(k). Counters of qada prayers made up on this day.
 * Show it only when the user owes qada: @if (qada.info().tot) { <div appQadaRow [dayKey]="k"></div> }
 */
@Component({
  selector: 'div[appQadaRow]',
  host: { class: 'rw' },
  imports: [ArNumPipe],
  template: `
    <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>القضاء</b><span>فاضل {{ qada.info().left | arNum }} صلاة</span></div>
    <div class="qdg">
      @for (x of owed(); track x.p) {
        <div class="qdc">
          <span>{{ x.n }}<small>فاضل {{ x.left | arNum }}</small></span>
          <button class="btn ghost" aria-label="قلّل" [disabled]="!doneToday(x.p)" (click)="day.changeQada(dayKey(), x.p, -1)">−</button>
          <b>{{ doneToday(x.p) | arNum }}</b>
          <button class="btn ghost" [attr.aria-label]="'قضيت ' + x.n" [disabled]="!x.left" (click)="day.changeQada(dayKey(), x.p, 1)">+</button>
        </div>
      }
    </div>
  `,
})
export class QadaRowComponent {
  readonly dayKey = input.required<string>();
  protected readonly qada = inject(QadaService);
  protected readonly day = inject(PrayerDayService);
  protected readonly owed = computed(() => this.qada.info().r.filter((x) => x.i));

  protected doneToday(p: string): number {
    return this.qada.doneOn(this.dayKey(), p);
  }
}

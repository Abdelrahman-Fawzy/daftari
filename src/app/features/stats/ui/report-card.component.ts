import { Component, inject, input } from '@angular/core';
import { ToastService } from '../../../core/ui/toast.service';
import { StatsViewState } from '../data/stats-view.state';
import { ReportModel } from '../domain/report';

/** "كشف حساب" of the period, with a copy button (old stReport + stcopy). */
@Component({
  selector: 'section[appStatsReportCard]',
  host: { class: 'card rep' },
  template: `
    @let r = report();
    <h2>كشف حساب <small>{{ r.label }}</small></h2><div class="grade">{{ r.grade }}</div>@for (row of r.rows; track $index) {<p><small>{{ row[0] }}</small> {{ row[1] }}</p>}@if (r.next) {<p class="nx">{{ r.next }}</p>}
    <button class="btn ghost" style="margin-top:10px" (click)="copy()">انسخ الكشف</button>@if (state.showReportText()) {<textarea class="sttx" readonly style="direction:rtl;font-family:inherit" [value]="r.text"></textarea><p class="note">النسخ التلقائي مش متاح هنا: علّم على النص وانسخه.</p>}
  `,
})
export class StatsReportCardComponent {
  readonly report = input.required<ReportModel & { label: string }>();
  protected readonly state = inject(StatsViewState);
  private readonly toast = inject(ToastService);

  /** Old: stcopy */
  protected copy(): void {
    const done = () => this.toast.show('اتنسخ الكشف');
    try {
      navigator.clipboard.writeText(this.report().text).then(done, () => this.state.showReportText.set(true));
    } catch {
      this.state.showReportText.set(true);
    }
  }
}

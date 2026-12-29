import { Component, inject, input } from '@angular/core';
import { ToastService } from '../../../core/ui/toast.service';
import { addDays, toDayKey, todayKey } from '../../../core/utils/date.utils';
import { HeadModel } from '../data/period-stats.service';
import { StatsViewState } from '../data/stats-view.state';
import { PERIOD_NAMES, periodRange } from '../domain/periods';

/** Title with › ‹, the period tabs and the compare chips (head of old vStats). */
@Component({
  selector: 'app-stats-head',
  host: { style: 'display:contents' },
  template: `
    @let h = head();
    <div class="mhead"><h2>إحصائيات {{ h.label }}</h2><button aria-label="الفترة اللي قبلها" (click)="state.shift(-1)">›</button><button aria-label="الفترة اللي بعدها" [disabled]="h.nextDisabled" [style.opacity]="h.nextDisabled ? '.35' : null" (click)="state.shift(1)">‹</button>@if (h.showNow) {<button style="font-size:14px;padding:0 12px" (click)="state.goNow()">النهارده</button>}</div>
    <div class="seg" role="tablist">@for (p of periods; track p[0]) {<button role="tab" [attr.aria-selected]="state.period() === p[0]" [class.on]="state.period() === p[0]" (click)="state.setPeriod(p[0])">{{ p[1] }}</button>}</div>
    <div class="stbar">@if (state.period() === 'custom') {<label class="fld"><span>من</span><input type="date" [value]="h.fromKey" [max]="today" (change)="setDate('from', $event)"></label><label class="fld"><span>لحد</span><input type="date" [value]="h.toKey" [max]="today" (change)="setDate('to', $event)"></label>}@if (state.period() !== 'year') {<div class="chips"><span class="stl">قارن بـ</span><button class="chip" [class.sel]="state.compare() !== 'year'" (click)="state.compare.set('prev')">{{ h.prevChip }}</button><button class="chip" [class.sel]="state.compare() === 'year'" (click)="state.compare.set('year')">نفس الفترة السنة اللي فاتت</button></div>}</div>
  `,
})
export class StatsHeadComponent {
  readonly head = input.required<HeadModel>();
  protected readonly state = inject(StatsViewState);
  private readonly toast = inject(ToastService);
  protected readonly periods = PERIOD_NAMES;
  protected readonly today = todayKey();

  /** Old: stChange 'stf' / 'stt'. A custom period is at most 3 years. */
  protected setDate(which: 'from' | 'to', e: Event): void {
    const value = (e.target as HTMLInputElement).value;
    if (!value) return;
    let c = { ...this.state.custom(), [which]: value };
    const [f, t] = periodRange('custom', this.state.anchor(), c);
    if (t.getTime() - f.getTime() > 3 * 366 * 864e5) {
      c = { ...c, from: toDayKey(addDays(t, -3 * 366)) };
      this.toast.show('أقصى فترة ٣ سنين');
    }
    this.state.custom.set(c);
  }
}

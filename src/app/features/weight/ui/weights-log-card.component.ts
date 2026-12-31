import { Component, computed, inject } from '@angular/core';
import { addDays, fromDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { WeightViewState } from '../data/weight-view-state.service';
import { WeightRepository } from '../data/weight.repository';
import { ar1, planPosition, planWeeks, round1, shortDate, targetAt } from '../domain/weight-plan';

/** "الأوزان كل أسبوع": one week at a time with › ‹ (old weekly table + 'wvw' + the 'wv' change). */
@Component({
  selector: 'section[appWeightsLogCard]',
  host: { class: 'card' },
  template: `
    <h2>الأوزان كل أسبوع <small>اوزن نفسك آخر كل أسبوع</small></h2>
    <div class="wkn"><button class="btn ghost" [disabled]="row().w <= 0" aria-label="الأسبوع اللي قبله" (click)="move(-1)">‹</button><b>{{ row().w === 0 ? 'البداية' : 'أسبوع ' + ar(row().w) + ' من ' + ar(weeks()) }}</b><button class="btn ghost" [disabled]="row().w >= weeks()" aria-label="الأسبوع اللي بعده" (click)="move(1)">›</button></div>
    <table class="wt"><thead><tr><th>الأسبوع</th><th>وزنك (كجم)</th><th>الفرق</th><th>المستهدف</th></tr></thead><tbody>
      <tr [class.cw]="row().current"><td>{{ row().w === 0 ? 'البداية' : 'أسبوع ' + ar(row().w) }}<small>{{ row().date }}</small></td><td><input type="number" inputmode="decimal" step="0.1" min="20" max="400" [value]="row().kg" [disabled]="row().w === 0"
        [attr.aria-label]="'وزن ' + (row().w === 0 ? 'البداية' : 'أسبوع ' + row().w)" (change)="save(row().w, $any($event.target).value)">@if (row().w > 0 && row().kg) {<button class="x" aria-label="امسح وزن الأسبوع ده" title="امسح" (click)="save(row().w, '')">×</button>}</td><td [class]="row().cls">{{ row().diff }}</td><td class="tg">{{ row().target }}</td></tr>
    </tbody></table>
  `,
})
export class WeightsLogCardComponent {
  private readonly repo = inject(WeightRepository);
  private readonly state = inject(WeightViewState);
  protected readonly ar = arNum;
  protected readonly weeks = computed(() => planWeeks(this.repo.config()));

  /** Week shown when the user did not move: the week that just ended. */
  private readonly defaultWeek = computed(() => {
    const n = planPosition(this.repo.config());
    return n ? Math.max(0, n.w - 1) : 0;
  });

  protected readonly row = computed(() => {
    const c = this.repo.config(), v = this.repo.values(), now = planPosition(c);
    const w = Math.min(this.weeks(), Math.max(0, this.state.weightsWeek() ?? this.defaultWeek()));
    let prev: number | null = null;
    for (let j = w - 1; j >= 0; j--) if (typeof v[j] === 'number') { prev = v[j] as number; break; }
    let diff = '', cls = '';
    if (typeof v[w] === 'number' && prev !== null && w > 0) {
      const x = round1((v[w] as number) - prev);
      diff = (x > 0 ? '+' : '') + ar1(x);
      cls = x <= 0 ? 'down' : 'up';
    }
    return {
      w, diff, cls,
      current: !!now && w === now.w - 1,
      date: shortDate(addDays(fromDayKey(c.startDate), w * 7)),
      kg: typeof v[w] === 'number' ? String(v[w]) : '',
      target: ar1(round1(targetAt(c, w))),
    };
  });

  /** Old 'wvw' */
  protected move(delta: number): void {
    this.state.weightsWeek.set(Math.min(this.weeks(), Math.max(0, (this.state.weightsWeek() ?? this.defaultWeek()) + delta)));
  }

  /** Old 'wv' change: empty or 0 clears the week. */
  protected save(w: number, text: string): void {
    const x = parseFloat(text);
    this.repo.setWeekWeight(w, isNaN(x) || x <= 0 ? null : x);
  }
}

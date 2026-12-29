/**
 * The three cards built from the plan weeks (old vWeightExtra):
 * "الأسبوع ده", "ملاحظات + الشارات", and "أسبوع بأسبوع".
 * The page computes the weeks once and gives them to each card.
 */
import { Component, computed, inject, input } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { WeightRepository } from '../data/weight.repository';
import { WeekSummary, ar1, cupsPerDay, round1, weekInsights, weightBadges } from '../domain/weight-plan';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** 0.85 -> "٨٥٪", null -> "—" (old pc inside vWeightExtra). */
const pct = (x: number | null) => (x == null ? '—' : arNum(Math.round(x * 100)) + '٪');
const avg1 = (x: number | null) => (x == null ? '—' : ar1(round1(x)));

@Component({
  selector: 'section[appWeightThisWeekCard]',
  host: { class: 'card' },
  imports: [ZeroBadgeDirective],
  template: `
    <h2>الأسبوع ده <small>{{ cur()?.n ? ar(cur()!.n) + ' يوم لحد النهارده' : 'الخطة لسه ما بدأتش' }}</small></h2>
    <div class="kpis"><div><small>الالتزام بالأكل</small><span class="big">{{ pct(cur()?.adh ?? null) }}</span>@if (cur()?.aN) {<br><small>{{ ar(cur()!.aN) }} يوم متسجّل</small>}</div><div><small>المية (متوسط)</small><span class="big">{{ avg1(cur()?.cups ?? null) }}</span> <small>من {{ ar(cups()) }} كوباية</small></div><div><small>المشي</small><span class="big">{{ ar(cur()?.mn || 0) }}</span> دقيقة<br><small>≈ {{ ar(cur()?.kc || 0) }} سعرة اتحرقت</small></div><div><small>النوم (متوسط)</small><span class="big">{{ avg1(cur()?.sl ?? null) }}</span> ساعة</div></div>
    <p class="note">سجّل الأكل والمية والمشي والنوم من صفحة النهارده.</p>
  `,
})
export class WeightThisWeekCardComponent {
  readonly weeks = input.required<WeekSummary[]>();
  private readonly repo = inject(WeightRepository);
  protected readonly ar = arNum;
  protected readonly pct = pct;
  protected readonly avg1 = avg1;
  protected readonly cur = computed<WeekSummary | undefined>(() => this.weeks()[this.weeks().length - 1]);
  protected readonly cups = computed(() => cupsPerDay(this.repo.config()));
}

@Component({
  selector: 'section[appWeightNotesCard]',
  host: { class: 'card' },
  template: `
    <h2>ملاحظات <small>من أرقامك</small></h2>
    @for (n of notes(); track $index) {
      <p class="wnote">{{ n }}</p>
    } @empty {
      <p class="note">لما تسجّل كام أسبوع (وزن وأكل ومشي ونوم)، هتظهرلك هنا ملاحظات عن إيه اللي بيفرق معاك فعلًا.</p>
    }
    <h2 style="margin-top:14px">الشارات <small>{{ ar(earned()) }} من {{ ar(badges().length) }}</small></h2>
    <div class="wbg">
      @for (b of badges(); track b[0]) {
        <span [class.on]="b[1]">{{ b[1] ? '★ ' : '' }}{{ b[0] }}</span>
      }
    </div>
  `,
})
export class WeightNotesCardComponent {
  readonly weeks = input.required<WeekSummary[]>();
  private readonly repo = inject(WeightRepository);
  protected readonly ar = arNum;
  protected readonly notes = computed(() => weekInsights(this.repo.config(), this.weeks(), this.repo.values(), cupsPerDay(this.repo.config())));
  protected readonly badges = computed(() => weightBadges(this.repo.config(), this.repo.currentKg(), this.repo.values(), this.weeks()));
  protected readonly earned = computed(() => this.badges().filter((b) => b[1]).length);
}

@Component({
  selector: 'section[appWeightWeekTableCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    <h2>أسبوع بأسبوع <small>التزام · مية · مشي · نوم · الوزن</small></h2><div style="overflow-x:auto"><table class="wt"><thead><tr><th>الأسبوع</th><th>التزام</th><th>مية (كوباية)</th><th>مشي (دقيقة)</th><th>نوم (ساعة)</th><th>الوزن</th></tr></thead><tbody>
      @for (o of rows(); track o.w) {
        <tr [class.cw]="o.w === nowWeek()"><td>أسبوع {{ ar(o.w) }}</td><td>{{ pct(o.adh) }}</td><td>{{ avg1(o.cups) }}</td><td>{{ o.mn ? ar(o.mn) : '—' }}</td><td>{{ avg1(o.sl) }}</td><td [class.down]="o.loss != null && o.loss >= 0" [class.up]="o.loss != null && o.loss < 0">{{ loss(o.loss) }}</td></tr>
      }
    </tbody></table></div>
  `,
})
export class WeightWeekTableCardComponent {
  readonly weeks = input.required<WeekSummary[]>();
  /** This plan week, or null outside the plan. */
  readonly nowWeek = input<number | null>(null);
  protected readonly ar = arNum;
  protected readonly pct = pct;
  protected readonly avg1 = avg1;
  /** Newest week first. */
  protected readonly rows = computed(() => [...this.weeks()].reverse());
  protected loss(l: number | null): string {
    return l == null ? '—' : (l > 0 ? '−' : l < 0 ? '+' : '') + ar1(Math.abs(l));
  }
}

import { Component, computed, inject, input } from '@angular/core';
import { arNum, percent } from '../../../core/utils/number.utils';
import { formatMonth, fromDayKey, toMonthKey } from '../../../core/utils/date.utils';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { sheetState } from '../../../shared/components/sheet/sheet-state';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { MoneyRepository } from '../data/money.repository';
import { Gameya } from '../domain/money.models';
import { addMonths, gameyaActive, gameyaIndex, monthDiff, pounds } from '../domain/money.rules';
import { readForm } from './form-values';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** "الجمعيات": monthly installments and the month you collect [vMoney gms]. */
@Component({
  selector: 'section[appMoneyGameyat]',
  host: { class: 'card' },
  imports: [ZeroBadgeDirective, AddButtonComponent, RowActionsComponent, SheetComponent],
  template: `
    <h2>الجمعيات<button appAdd="جمعية جديدة" (click)="form.add()"></button></h2>
    @for (x of list(); track x.g.k) {
      <div class="bk">
        <div class="bkh"><div><b data-u>{{ x.g.name }}</b><small>{{ eg(x.g.amt) }} في الشهر × {{ ar(x.g.n) }} شهر = {{ eg(x.g.amt * x.g.n) }}</small></div><span class="big" style="font-size:22px">{{ x.state }}</span></div>
        <div class="bar"><span [style.width.%]="x.paidPct"></span></div>
        <div class="bkm">دفعت {{ ar(x.paidCount) }} من {{ ar(x.g.n) }} قسط · دورك تقبض في {{ x.turnMonth }}@if (x.got) { · قبضتها ✓}</div>
        <div class="bka">@if (x.active) {<button class="chip" [class.on]="x.paid" style="cursor:pointer" [attr.aria-pressed]="x.paid" (click)="repo.togglePaid('gameya', x.g.k, monthKey())">{{ x.paid ? 'دفعت قسط الشهر ✓' : 'دفعت قسط الشهر' }}</button>}@if (x.canCollect || x.got) {<button class="chip" [class.on]="x.got" style="cursor:pointer" [attr.aria-pressed]="x.got" (click)="repo.toggleGameyaGot(x.g.k)">{{ x.got ? 'قبضت ✓' : 'قبضت الجمعية' }}</button>}<app-row-actions [name]="x.g.name" (edit)="form.edit(x.g)" (remove)="repo.remove(x.g.k, x.g.name)" /></div>
      </div>
    } @empty {
      <div class="empty">مفيش جمعيات.</div>
    }
    <app-sheet [title]="form.item() ? 'عدّل الجمعية' : 'جمعية جديدة'" [open]="form.isOpen()" (openChange)="form.change($event)">
      @if (form.isOpen()) {
      @let x = form.item();
      <form class="bform" (submit)="save($event)">
        <div class="cfg"><input type="text" name="name" [value]="x?.name || ''" placeholder="اسم الجمعية" required maxlength="40" aria-label="اسم الجمعية"><input type="number" name="amt" min="1" step="any" inputmode="decimal" [value]="x?.amt ?? ''" placeholder="القسط الشهري" required aria-label="القسط الشهري"></div>
        <div class="cfg"><label class="fld"><span>عدد الشهور</span><input type="number" name="n" min="2" max="60" [value]="x?.n ?? 10" required></label><label class="fld"><span>دورك الشهر رقم</span><input type="number" name="turn" min="1" max="60" [value]="x?.turn ?? 1" required></label></div>
        <div class="cfg"><label class="fld"><span>بدأت في</span><input type="month" name="start" [value]="x?.start ?? thisMonth" required></label></div>
        <button class="btn">{{ x ? 'احفظ' : 'ضيف' }}</button>
      </form>
      }
    </app-sheet>
  `,
})
export class GameyatCardComponent {
  protected readonly repo = inject(MoneyRepository);
  readonly monthKey = input.required<string>();

  protected readonly form = sheetState<Gameya>();
  protected readonly thisMonth = toMonthKey(new Date());

  protected readonly list = computed(() => {
    const mk = this.monthKey();
    return this.repo.gameyat().map((g) => {
      const i = gameyaIndex(g, mk), active = gameyaActive(g, mk);
      const paidCount = Object.keys(g.paid || {}).filter((m) => this.repo.paidOf(g, m)).length;
      const got = !!(g.got && this.repo.exists(g.got));
      const turn = addMonths(g.start, g.turn - 1);
      return {
        g, active, got, paidCount,
        paid: !!this.repo.paidOf(g, mk),
        state: active ? `${arNum(i + 1)}/${arNum(g.n)}` : i < 0 ? 'لسه' : 'خلصت',
        paidPct: percent(paidCount, g.n),
        turnMonth: formatMonth(fromDayKey(turn)),
        canCollect: monthDiff(turn, mk) >= 0,
      };
    });
  });

  protected save(e: Event): void {
    const { v } = readForm(e), x = this.form.item();
    if (x) this.repo.editGameya(x.k, v, this.monthKey());
    else this.repo.addGameya(v);
    this.form.close();
  }

  protected readonly ar = arNum;
  protected readonly eg = pounds;
}

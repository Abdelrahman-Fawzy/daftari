import { Component, computed, inject } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { RamadanStore } from '../data/ramadan.store';
import { QIYAM_LEVELS, khatmaCountText } from '../domain/ramadan-text';

/** "أهدافك لرمضان" form. Old: goals in vRamadan + rmSubmit('rmgoals') */
@Component({
  selector: 'section[appRmGoalsCard]',
  host: { class: 'card' },
  template: `
    @let g = store.goals();
    <h2>أهدافك لرمضان</h2>
    <form class="rmgf" (submit)="save($event)">
      <label class="fld"><span>كام ختمة؟</span><select name="kh">
        @for (o of khatmaOptions(); track o.n) {
          <option [value]="o.n" [selected]="(g.kh || 1) === o.n">{{ o.text }}</option>
        }
      </select></label>
      <label class="fld"><span>هدفك في القيام كل ليلة</span><select name="qlv">
        @for (o of qiyamOptions; track o.n) {
          <option [value]="o.n" [selected]="(g.qlv || 1) === o.n">{{ o.text }}</option>
        }
      </select></label>
      <label class="fld"><span>تفطير صائم (عدد في الشهر)</span><input type="text" inputmode="numeric" name="tft" [value]="g.tft || ''" placeholder="مثلًا 10"></label>
      <label class="fld"><span>صدقة كل يوم (جنيه)</span><input type="text" inputmode="numeric" name="sdt" [value]="g.sdt || ''" placeholder="مثلًا 20"></label>
      <label class="fld"><span>حاجة عايز تبطلها في رمضان</span><input type="text" name="hb" [value]="g.hb || ''" placeholder="مثلًا السجاير أو السوشيال ميديا"></label>
      <button class="btn">احفظ الأهداف</button>
    </form>
  `,
})
export class RamadanGoalsCardComponent {
  protected readonly store = inject(RamadanStore);

  /** "ختمتين (٤١ صفحة في اليوم)" */
  protected readonly khatmaOptions = computed(() => {
    const len = this.store.info()?.len || 30;
    return [1, 2, 3, 4, 5].map((n) => ({
      n,
      text: `${khatmaCountText(n)} (${arNum(Math.ceil((604 * n) / len))} صفحة في اليوم)`,
    }));
  });

  /** "غير الغافلين (١٠ آية)" */
  protected readonly qiyamOptions = [1, 2, 3].map((n) => ({
    n,
    text: `${QIYAM_LEVELS[n][0].replace('من ', '')} (${arNum(QIYAM_LEVELS[n][1])} آية)`,
  }));

  protected save(e: Event): void {
    e.preventDefault();
    this.store.saveGoals(Object.fromEntries(new FormData(e.target as HTMLFormElement)));
  }
}

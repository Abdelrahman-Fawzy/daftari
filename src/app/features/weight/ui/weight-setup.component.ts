import { Component, inject } from '@angular/core';
import { parseNumber } from '../../../core/utils/number.utils';
import { WeightRepository } from '../data/weight.repository';

/** "ابدأ خطة الوزن" shown before a plan exists (old wSetupView + the 'wsetup' form). */
@Component({
  selector: 'app-weight-setup',
  host: { style: 'display:contents' },
  template: `
    <div class="mhead"><h2>الوزن والصحة</h2></div><div class="grid"><section class="card" style="grid-column:1/-1"><h2>ابدأ خطة الوزن</h2>
      <p class="note" style="margin-top:0">اكتب وزنك النهارده وهدفك، والدفتر يحسبلك معدلك كل أسبوع وإمتى هتوصل.</p>
      <form class="cfg" (submit)="save($event)"><label class="fld"><span>وزنك دلوقتي (كجم)</span><input type="number" name="start" min="30" max="300" step="0.1" required inputmode="decimal" placeholder="مثلًا 82"></label>
      <label class="fld"><span>هدفك (كجم)</span><input type="number" name="goal" min="30" max="300" step="0.1" required inputmode="decimal" placeholder="مثلًا 75"></label>
      <label class="fld"><span>في كام أسبوع</span><input type="number" name="weeks" min="1" max="104" value="12" required inputmode="numeric"></label>
      <label class="fld"><span>طولك (سم، اختياري)</span><input type="number" name="height" min="100" max="230" inputmode="numeric" placeholder="مثلًا 175"></label>
      <button class="btn" style="align-self:end">ابدأ</button></form></section></div>
  `,
})
export class WeightSetupComponent {
  private readonly repo = inject(WeightRepository);

  protected save(e: Event): void {
    e.preventDefault();
    const v = new FormData(e.target as HTMLFormElement);
    const start = parseNumber(v.get('start')), goal = parseNumber(v.get('goal'));
    if (!(start > 0 && goal > 0)) return;
    this.repo.startPlan(start, goal, Math.max(1, parseInt(String(v.get('weeks'))) || 12), parseNumber(v.get('height')) || 0);
  }
}

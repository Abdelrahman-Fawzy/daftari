import { Component, computed, inject } from '@angular/core';
import { RamadanStore } from '../data/ramadan.store';

/** "جرّب وضع رمضان": move Ramadan around today to preview it. Old: testBar in vRamadan */
@Component({
  selector: 'section[appRmTestCard]',
  host: { class: 'card rmtest', style: 'grid-column:1/-1' },
  template: `
    <h2>جرّب وضع رمضان <small>عشان تشوف شكله قبل ما ييجي</small></h2>
    <div class="qlch">
      @for (o of options; track o[0]) {
        <button class="chip" [class.on]="test() === o[0]" (click)="store.setTest(o[0])">{{ o[1] }}</button>
      }
      @if (test()) {
        <button class="chip" (click)="store.setTest('')">اقفل التجربة</button>
      }
    </div>
    @if (test()) {
      <p class="note">التجربة بتكتب على أيام حقيقية، فامسح اللي جربته لو مش عايزه.</p>
    }
  `,
})
export class RamadanTestCardComponent {
  protected readonly store = inject(RamadanStore);
  protected readonly options: Array<[string, string]> = [
    ['pre', 'قبل رمضان'], ['1', 'أول يوم'], ['15', 'يوم ١٥'], ['23', 'يوم ٢٣ (العشر)'], ['30', 'آخر يوم'], ['post', 'بعد العيد'],
  ];
  protected readonly test = computed(() => this.store.info()?.test);
}

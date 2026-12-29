import { Component, computed, inject } from '@angular/core';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { RamadanStore } from '../data/ramadan.store';

/** "رمضان بدأ عندك في يوم تاني؟": move the start a day, or set 29/30 days. Old: adj in vRamadan */
@Component({
  selector: 'details[appRmAdjust]',
  host: { class: 'qdt rmadj' },
  imports: [ArNumPipe],
  template: `
    <summary>رمضان بدأ عندك في يوم تاني؟</summary>
    <p class="note">التواريخ محسوبة بتقويم أم القرى. لو الرؤية في بلدك خلّت رمضان يبدأ بيوم بدري أو متأخر، أو كان ٢٩ يوم بدل ٣٠، عدّلها هنا.</p>
    <div class="qlch">
      @for (o of shifts; track o[0]) {
        <button class="chip" [class.on]="adj() === o[0]" (click)="store.setAdjust(o[0])">{{ o[1] }}</button>
      }
      @for (v of lengths; track v) {
        <button class="chip" [class.on]="len() === v" (click)="store.setLength(v)">{{ v | arNum }} يوم</button>
      }
    </div>
  `,
})
export class RamadanAdjustComponent {
  protected readonly store = inject(RamadanStore);
  protected readonly shifts: Array<[number, string]> = [[-1, 'يوم بدري'], [0, 'زي التقويم'], [1, 'يوم متأخر']];
  protected readonly lengths = [29, 30];
  protected readonly adj = computed(() => this.store.config().adj || 0);
  protected readonly len = computed(() => this.store.info()?.len);
}

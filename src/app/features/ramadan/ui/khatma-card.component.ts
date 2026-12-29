import { Component, computed, inject, input } from '@angular/core';
import { RamadanStore } from '../data/ramadan.store';
import { khatmaCountText } from '../domain/ramadan-text';
import { RamadanKhatmaBoxComponent } from './khatma-box.component';

/** "الختمة" card. Old: vRamadan (khatma card) */
@Component({
  selector: 'section[appRmKhatmaCard]',
  host: { class: 'card' },
  imports: [RamadanKhatmaBoxComponent],
  template: `
    <h2>الختمة <small>{{ title() }}</small></h2>
    <div appRmKhatmaBox [dayKey]="dayKey()" full></div>
    <p class="note">لو اتأخرت يوم، ورد الأيام الجاية بيزيد لوحده عشان تلحق.</p>
  `,
})
export class RamadanKhatmaCardComponent {
  readonly dayKey = input.required<string>();
  private readonly store = inject(RamadanStore);
  protected readonly title = computed(() => khatmaCountText(this.store.goals().kh || 1));
}

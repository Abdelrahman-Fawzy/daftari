import { Component, computed, input } from '@angular/core';
import { RAMADAN_HADITH, RamadanHadithId } from '../domain/ramadan-text';

/** The hadith under a card. Old: rmSrc(id) */
@Component({
  selector: 'details[appRmHadith]',
  host: { class: 'jsrc' },
  template: `<summary>الحديث</summary><p>{{ text()[0] }}</p><small>{{ text()[1] }}</small>`,
})
export class RamadanHadithComponent {
  readonly appRmHadith = input.required<RamadanHadithId>();
  protected readonly text = computed(() => RAMADAN_HADITH[this.appRmHadith()]);
}

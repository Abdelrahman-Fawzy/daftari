import { Component, computed, inject, input } from '@angular/core';
import { SettingsService } from '../../../core/settings/settings.service';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { PrayerDayService } from '../data/prayer-day.service';
import { jumuahItemsFor } from '../domain/prayer.rules';

/**
 * Old: jmCard(k). Sunnah of Friday. Show it on Fridays only:
 *   @if (isFriday(k)) { <section appJumuahCard [dayKey]="k"></section> }
 */
@Component({
  selector: 'section[appJumuahCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  imports: [ArNumPipe],
  template: `
    <h2>سنن الجمعة <small>{{ doneCount() | arNum }} من {{ items().length | arNum }}</small></h2>
    <div class="chips">
      @for (x of items(); track x.id) {
        <button class="chip" [class.on]="x.on" style="cursor:pointer" [attr.aria-pressed]="x.on" (click)="day.toggleJumuah(dayKey(), x.id)">{{ x.on ? '✓ ' : '' }}{{ x.name }}</button>
      }
    </div>
  `,
})
export class JumuahCardComponent {
  readonly dayKey = input.required<string>();
  protected readonly day = inject(PrayerDayService);
  private readonly settings = inject(SettingsService);

  protected readonly items = computed(() => {
    const j = this.day.get(this.dayKey()).jm ?? {};
    return jumuahItemsFor(this.settings.isMale()).map(([id, name]) => ({ id, name, on: !!j[id] }));
  });
  protected readonly doneCount = computed(() => this.items().filter((x) => x.on).length);
}

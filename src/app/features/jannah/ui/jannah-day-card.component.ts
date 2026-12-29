import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { JannahService } from '../data/jannah.service';
import { DHIKR_DEEDS } from '../domain/jannah-deeds';
import { gardenParts } from '../domain/jannah-wording';
import { DhikrTileComponent } from './dhikr-tile.component';
import { LegendComponent } from './legend.component';

/** The four quick dhikr on the home card (old jCard Q). */
const QUICK_IDS = ['saw', 'hwl', 'slw', 'sub'];

/**
 * The "ابني جنتك" card on the home page (old jCard(k)).
 *   <section appJannahDayCard [dayKey]="k"></section>
 */
@Component({
  selector: 'section[appJannahDayCard]',
  imports: [RouterLink, DhikrTileComponent, LegendComponent],
  host: { class: 'card jcard', style: 'grid-column:1/-1' },
  template: `
    <h2>ابني جنتك <small><a routerLink="/jannah">كل الأعمال</a></small></h2>
    @if (empty()) {
      <p class="jsen" style="margin-top:0">لسه ما سجّلتش حاجة. أول تسبيحة بشجرة في الجنة إن شاء الله.</p>
    } @else {
      <app-jannah-legend [totals]="totals()" [compact]="true" />
    }
    <div class="jcs jq">
      @for (D of quick; track D.id) {
        <div appJannahTile [deed]="D" [dayKey]="dayKey()" [quick]="true"></div>
      }
    </div>
  `,
})
export class JannahDayCardComponent {
  readonly dayKey = input.required<string>();
  private readonly jannah = inject(JannahService);

  protected readonly quick = QUICK_IDS.map((id) => DHIKR_DEEDS.find((D) => D.id === id)!);
  protected readonly totals = computed(() => this.jannah.dayTotals(this.dayKey()));
  protected readonly empty = computed(() => !gardenParts(this.totals()).length);
}

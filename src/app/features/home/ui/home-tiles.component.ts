import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { arNum } from '../../../core/utils/number.utils';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { HomeSummaryService } from '../data/home-summary.service';
import { TILE_COLORS } from '../domain/home.rules';

/** The section tiles grid (old div.hmg + tile() in vHome). */
@Component({
  selector: 'div[appHomeTiles]',
  host: { class: 'hmg' },
  imports: [RouterLink, IconComponent],
  template: `@for (t of summary.tiles(); track t.id) {<a class="htile" [routerLink]="'/' + t.view" [style.--hc]="colors[t.id]"><span class="hti"><svg [appIcon]="t.view"></svg></span><span class="htx"><b>{{ t.name }}</b><small>{{ t.sub }}</small></span>@if (t.value != null) {<span class="htb" [class.none]="!round(t.value)"><i><u [style.width.%]="round(t.value)"></u></i>@if (round(t.value)) {<em>{{ ar(round(t.value)) }}٪</em>}</span>}</a>}`,
})
export class HomeTilesComponent {
  protected readonly summary = inject(HomeSummaryService);
  protected readonly colors = TILE_COLORS;
  protected readonly round = Math.round;
  protected readonly ar = arNum;
}

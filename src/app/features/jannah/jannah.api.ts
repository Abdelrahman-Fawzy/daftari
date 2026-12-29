/**
 * What other sections may use from "ابني جنتك".
 *
 * - JannahDayCardComponent: the home page card (old jCard(k)), show it when the section is on:
 *     @if (settings.isSectionOn('jannah')) { <section appJannahDayCard [dayKey]="k"></section> }
 *   It must sit directly in a `.grid` (it spans the full row).
 * - JannahService.dayTotals(k): what a day planted (old jDay), if a section needs the numbers.
 */
export { JannahDayCardComponent } from './ui/jannah-day-card.component';
export { JannahService } from './data/jannah.service';

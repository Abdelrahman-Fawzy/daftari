import { Component, computed, input } from '@angular/core';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { ITEM_TITLE } from '../domain/jannah-deeds';
import { JannahTotals } from '../domain/jannah.models';
import { GARDEN_ITEMS, ITEM_WORDS, QIYAM_LEVEL_NAMES, plural } from '../domain/jannah-wording';
import { ItemIconComponent } from './item-icon.component';

/**
 * What the day (or a range) earned: one tile each, with its picture, count and where it came from.
 *   <app-jannah-legend [totals]="T" />        compact = without the sources (home card)
 */
@Component({
  selector: 'app-jannah-legend',
  imports: [ItemIconComponent, ArNumPipe],
  host: { style: 'display:contents' },
  template: `
    @let T = totals();
    <ul class="jlg" [class.jlgc]="compact()">
      @for (x of shown(); track x.id) {
        <li><svg [appJannahIcon]="x.id"></svg><div><b>{{ x.text }}</b>@if (!compact()) {<small>{{ x.from }}</small>}</div></li>
      }
      @if (T.fast) { <li><div><b>{{ plural(T.fast, words.fast) }}</b></div></li> }
      @if (T.qln) { <li><div><b>{{ T.qln === 1 ? 'قمت الليل' : plural(T.qln, words.night) }}</b>@if (T.qln === 1 && T.qlb && !compact()) {<small>اتكتبت {{ levels[T.qlb] }}</small>}</div></li> }
      @if (T.has) { <li><div><b>{{ plural(T.has, words.has) }}</b></div></li> }
      @if (T.dar) { <li><div><b>{{ plural(T.dar, words.dar) }}</b>@if (!compact()) {<small>اترفعت لك</small>}</div></li> }
      @if (T.say) { <li><div><b>{{ plural(T.say, words.say) }}</b>@if (!compact()) {<small>اتمحت عنك</small>}</div></li> }
      @if (T.sea) { <li><div><b>خطاياك اتحطت{{ T.sea > 1 ? ' × ' + (T.sea | arNum) : '' }}</b>@if (!compact()) {<small>ولو كانت مثل زبد البحر</small>}</div></li> }
      @if (T.qh) { <li><div><b>≈ {{ quranRewards() | arNum }} حسنة</b>@if (!compact()) {<small>من القرآن</small>}</div></li> }
    </ul>
    @if (!compact()) {
      <details class="jkey"><summary>كل حاجة جاية منين؟</summary><ul>
        @for (x of all; track x.id) {
          <li><svg [appJannahIcon]="x.id"></svg><span><b>{{ x.name }}</b> {{ x.from }}</span></li>
        }
      </ul></details>
    }
  `,
})
export class LegendComponent {
  readonly totals = input.required<JannahTotals>();
  readonly compact = input(false);
  protected readonly levels = QIYAM_LEVEL_NAMES;
  protected readonly plural = plural;
  protected readonly words = {
    ...ITEM_WORDS,
    fast: ['صيام يوم', 'صيام يومين', 'أيام صيام', 'يوم صيام'],
    night: ['قيام ليلة', 'قيام ليلتين', 'ليالي قيام', 'ليلة قيام'],
  };

  /** ITEM_TITLE is "شجرة: من سبحان الله ...". */
  protected readonly all = GARDEN_ITEMS.map((id) => {
    const [name, from] = ITEM_TITLE[id].split(': ');
    return { id, name, from };
  });

  /** Only the things that were earned, "٣ شجرات" each. */
  protected readonly shown = computed(() =>
    this.all.filter((x) => this.totals()[x.id]).map((x) => ({ ...x, text: plural(this.totals()[x.id], ITEM_WORDS[x.id]) })),
  );
  protected readonly quranRewards = computed(() => Math.round(this.totals().qh / 100) * 100);
}

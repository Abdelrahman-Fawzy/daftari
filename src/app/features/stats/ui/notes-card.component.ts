import { Component, input } from '@angular/core';
import { TextPart } from '../data/stats-history.service';

/** Sentences with bold parts, as the old ins / stCorr strings. */
@Component({
  selector: 'p[appStatsSentence]',
  template: `@for (x of parts(); track $index) {@if (x.b) {<b [attr.data-u]="x.u ? '' : null">{{ x.t }}</b>} @else {<ng-container>{{ x.t }}</ng-container>}}`,
})
export class StatsSentenceComponent {
  readonly parts = input.required<TextPart[]>({ alias: 'appStatsSentence' });
}

/** "ملاحظات": insights and correlations (old ins + stCorr). */
@Component({
  selector: 'section[appStatsNotesCard]',
  imports: [StatsSentenceComponent],
  host: { class: 'card ins', style: 'grid-column:1/-1' },
  template: `
    <h2>ملاحظات</h2>@for (p of notes().ins; track $index) {<p [appStatsSentence]="p"></p>}@if (notes().cor.length) {<h3 class="sh3">علاقات بين الأقسام <small>من آخر ١٢٠ يوم</small></h3>@for (p of notes().cor; track $index) {<p [appStatsSentence]="p"></p>}<p class="note">دي علاقات من أرقامك، مش لازم تكون سبب ونتيجة، بس بتوريك إيه اللي بيمشي مع بعض.</p>}
  `,
})
export class StatsNotesCardComponent {
  readonly notes = input.required<{ ins: TextPart[][]; cor: TextPart[][] }>();
}

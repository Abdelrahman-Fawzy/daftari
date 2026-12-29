import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { arNum } from '../../../../core/utils/number.utils';
import { QuranService } from '../../data/quran.service';
import { pageSurahNames, rangeText, splitListOverPrayers } from '../../domain/mushaf';
import { QuranDay, RATING_NAMES } from '../../domain/quran.models';
import { ReviewGroup } from '../../domain/review-plan';
import { QuranUiState } from '../quran-ui.state';

/**
 * One review group in the day card (القريب، البعيد، ورد المراجعة …) with its page chips.
 * Part of the old qrTodayCard + qrChips.
 */
@Component({
  selector: 'div[appQuranReviewGroup]',
  host: { class: 'qg', '[class.dn]': 'g().done' },
  template: `
    <div class="qgh"><b>{{ g().t }}</b><small>{{ g().sub }}</small></div>
    <p class="qtx">{{ g().txt || rangeText(g().pages) }}@if (g().note) {<br><small class="note">{{ g().note }}</small>}</p>
    @if (split(); as S) {
      <div class="qsp">@for (x of S; track $index) {<span><small>{{ x[0] }}</small>{{ ar(x[1]) }}{{ x[2] !== x[1] ? '–' + ar(x[2]) : '' }}</span>}</div>
    }
    @if (g().pages.length > 24) {
      <details class="qdt" [attr.data-qdt]="g().id" [open]="ui.openChipLists().has(g().id)" (toggle)="onToggle($event)">
        <summary>{{ g().done ? 'شوف التقييم' : 'علّم الصفحات اللي غلطت فيها' }} ({{ ar(g().pages.length) }} صفحة)</summary>
        <ng-container *ngTemplateOutlet="chips" />
      </details>
    } @else {
      <ng-container *ngTemplateOutlet="chips" />
    }
    @if (g().done) {
      <button class="qok qoku" title="دوس لو علّمتها بالغلط" (click)="quran.uncommitGroup(dayKey(), g().id)">✓ اتراجعت <small>· دوس تلغيها</small></button>
    } @else {
      <div class="chips"><button class="btn" (click)="commit()">خلصت المراجعة ✓</button></div>
      @if (g().pages.length <= 24) {
        <p class="note" style="margin-top:6px">دوس على الصفحة اللي غلطت فيها: مرة «غلطات» ومرتين «نسيتها». الباقي هيتسجل متقن.</p>
      }
    }

    <ng-template #chips>
      <div class="qchs">
        @for (p of g().pages; track p) {
          @if (g().done || rated(p)) {
            <span [class]="'qch r' + (rated(p) || 1)" [title]="'صفحة ' + ar(p) + ': ' + names[rated(p) || 1]">{{ ar(p) }}</span>
          } @else {
            <button [class]="'qch r' + picked(p)" [title]="surahs(p)"
                    [attr.aria-label]="'صفحة ' + ar(p) + (picked(p) ? '، ' + names[picked(p)] : '')"
                    (click)="ui.cycleRating(p)">{{ ar(p) }}</button>
          }
        }
      </div>
    </ng-template>
  `,
  imports: [NgTemplateOutlet],
})
export class QuranReviewGroupComponent {
  readonly group = input.required<ReviewGroup>({ alias: 'appQuranReviewGroup' });
  readonly day = input.required<QuranDay>();
  readonly dayKey = input.required<string>();

  protected readonly quran = inject(QuranService);
  protected readonly ui = inject(QuranUiState);
  protected readonly names = RATING_NAMES;
  protected readonly ar = arNum;
  protected readonly rangeText = rangeText;
  protected readonly surahs = pageSurahNames;

  protected readonly g = this.group;

  /** Big khatma wird split over the five prayers. */
  protected readonly split = computed(() => {
    const g = this.g();
    return g.big && !g.done && g.pages.length >= 5 ? splitListOverPrayers(g.pages) : null;
  });

  /** Rating saved today for this page (0 = not yet). */
  protected rated(p: number): number {
    return (this.day().rv || {})[p] || 0;
  }

  /** Rating picked on the chip, before saving. */
  protected picked(p: number): number {
    return this.ui.picked()[p] || 0;
  }

  protected onToggle(e: Event): void {
    this.ui.setChipListOpen(this.g().id, (e.target as HTMLDetailsElement).open);
  }

  protected commit(): void {
    const pages = this.g().pages;
    this.quran.commitGroup(this.dayKey(), this.g().id, this.ui.picked());
    this.ui.clearPicked(pages);
  }
}

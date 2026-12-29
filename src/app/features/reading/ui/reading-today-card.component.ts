import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { percent } from '../../../core/utils/number.utils';
import { ReadingRepository } from '../data/reading.repository';
import { BookCardComponent } from './book-card.component';

/**
 * Reading card of the daily view: pages read that day and the first 3 books being read.
 * Old: vReadingToday(k).   Usage: <section appReadingTodayCard [dayKey]="k"></section>
 */
@Component({
  selector: 'section[appReadingTodayCard]',
  imports: [ArNumPipe, BookCardComponent, RouterLink],
  host: { class: 'card' },
  template: `
    <h2>القراءة <small>{{ pages() | arNum }} من {{ cfg().daily | arNum }} صفحة</small></h2><div class="bar" style="margin:-4px 0 10px"><span [style.width.%]="pct()"></span></div>
    @for (b of reading(); track b.k) {
      <div appBookCard [book]="b" [dayKey]="dayKey()"></div>
    } @empty {
      <div class="empty">ضيف الكتاب اللي بتقراه من <a routerLink="/reading">تبويب القراءة</a>.</div>
    }
  `,
})
export class ReadingTodayCardComponent {
  readonly dayKey = input.required<string>();
  private readonly repo = inject(ReadingRepository);

  protected readonly cfg = this.repo.config;
  protected readonly pages = computed(() => this.repo.pagesOn(this.dayKey()));
  protected readonly pct = computed(() => percent(Math.min(this.pages(), this.cfg().daily), this.cfg().daily));
  protected readonly reading = computed(() => this.repo.books().filter((b) => b.status === 'reading').slice(0, 3));
}

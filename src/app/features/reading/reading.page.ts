import { Component, computed, inject, signal } from '@angular/core';
import { PageTabsService } from '../../layout/page-tabs/page-tabs.service';
import { AddButtonComponent } from '../../shared/components/add-button/add-button.component';
import { ArNumPipe } from '../../shared/pipes/ar-num.pipe';
import { ReadingRepository } from './data/reading.repository';
import { BookSheetComponent } from './ui/book-sheet.component';
import { BookCardComponent } from './ui/book-card.component';
import { DoneListCardComponent } from './ui/done-list-card.component';
import { ReadingMonthCardComponent } from './ui/reading-month-card.component';
import { ReadingSummaryCardComponent } from './ui/reading-summary-card.component';
import { WantListCardComponent } from './ui/want-list-card.component';

/** The reading page. Old: vReading */
@Component({
  selector: 'app-reading-page',
  imports: [
    ArNumPipe, BookCardComponent, ReadingSummaryCardComponent, ReadingMonthCardComponent,
    AddButtonComponent, BookSheetComponent, WantListCardComponent, DoneListCardComponent,
  ],
  host: { style: 'display:contents' },
  template: `
    <div class="mhead"><h2>القراءة</h2></div>
    @switch (tabs.current()) {
      @case ('progress') {
        <div class="hgrid">
          <section appReadingSummaryCard></section>
          <section appReadingMonthCard></section>
        </div>
      }
      @case ('done') {
        <div class="grid"><section appDoneListCard></section></div>
      }
      @default {
        <div class="grid">
          <section class="card" style="grid-column:1/-1"><h2>بقرا دلوقتي <small>{{ reading().length | arNum }}</small><button appAdd="كتاب جديد" (click)="books.add('reading')"></button></h2><app-book-sheet #books />
            @for (b of reading(); track b.k) {
              <div appBookCard [book]="b" [quotesOpen]="openQuotes() === b.k" (toggleQuotes)="toggleQuotes(b.k)"></div>
            } @empty {
              <div class="empty">مفيش كتاب شغال. ضيف كتاب من + أو ابدأ واحد من «عايز أقراه».</div>
            }
          </section>
          <section appWantListCard></section>
        </div>
      }
    }
  `,
})
export class ReadingPage {
  protected readonly tabs = inject(PageTabsService);
  private readonly repo = inject(ReadingRepository);
  protected readonly reading = computed(() => this.repo.books().filter((b) => b.status === 'reading'));

  /** Only one book shows its quotes at a time. Old: rOpen */
  protected readonly openQuotes = signal<string | null>(null);

  protected toggleQuotes(id: string): void {
    this.openQuotes.update((cur) => (cur === id ? null : id));
  }
}

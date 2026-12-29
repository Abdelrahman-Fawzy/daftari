import { Component, computed, inject } from '@angular/core';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { fromDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { ReadingRepository } from '../data/reading.repository';
import { Book, bookDays, formatShortDay } from '../domain/reading.models';
import { BookSheetComponent } from './book-sheet.component';

/** "خلصت": finished books with stars and "اقراه تاني". */
@Component({
  selector: 'section[appDoneListCard]',
  imports: [AddButtonComponent, ArNumPipe, BookSheetComponent, RowActionsComponent],
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    <h2>خلصت <small>{{ done().length | arNum }} كتاب</small><button appAdd="كتاب خلصته" (click)="books.add('done')"></button></h2><app-book-sheet #books />
    @for (b of done(); track b.k) {
      <div class="row acts"><span class="t"><span data-u>{{ b.title }}</span><small><span data-u>{{ b.author || '' }}</span>{{ details(b) }}</small></span><span class="stars" role="group" aria-label="تقييم">@for (n of stars; track n) {<button [class.on]="(b.rate || 0) >= n" [attr.aria-label]="(n | arNum) + ' من ٥'" (click)="repo.rate(b, n)">★</button>}</span><button class="btn ghost" (click)="repo.readAgain(b)">اقراه تاني</button><app-row-actions [name]="b.title" (edit)="books.edit(b)" (remove)="repo.remove(b)" /></div>
    } @empty {
      <div class="empty">أول كتاب تخلصه هيظهر هنا.</div>
    }
  `,
})
export class DoneListCardComponent {
  protected readonly repo = inject(ReadingRepository);
  protected readonly stars = [1, 2, 3, 4, 5];
  /** Last finished first. */
  protected readonly done = computed(() =>
    this.repo.books().filter((b) => b.status === 'done').sort((a, b) => (b.finished || '').localeCompare(a.finished || '')),
  );

  /** " · خلصته ١٧ ديسمبر · في ١٢ يوم · ٣ اقتباس" */
  protected details(b: Book): string {
    const days = bookDays(b), q = (b.q || []).length;
    return (b.finished ? ' · خلصته ' + formatShortDay(fromDayKey(b.finished)) : ' · خلصته قبل كده')
      + (days ? ' · في ' + arNum(days) + ' يوم' : '')
      + (q ? ' · ' + arNum(q) + ' اقتباس' : '');
  }
}

import { Component, inject } from '@angular/core';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { ReadingRepository } from '../data/reading.repository';
import { BookSheetComponent } from './book-sheet.component';

/** "عايز أقراه": books waiting to be started. */
@Component({
  selector: 'section[appWantListCard]',
  imports: [AddButtonComponent, ArNumPipe, BookSheetComponent, RowActionsComponent],
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    <h2>عايز أقراه <small>{{ want().length | arNum }}</small><button appAdd="كتاب عايز أقراه" (click)="books.add('want')"></button></h2><app-book-sheet #books />
    @for (b of want(); track b.k) {
      <div class="row">
        @if (want().length > 1) {
          <span class="ordb">
            <button type="button" [disabled]="$first" [attr.aria-label]="'طلّع ' + b.title + ' لفوق'" (click)="repo.moveWant($index, -1)">↑</button>
            <b>{{ $index + 1 | arNum }}</b>
            <button type="button" [disabled]="$last" [attr.aria-label]="'نزّل ' + b.title + ' لتحت'" (click)="repo.moveWant($index, 1)">↓</button>
          </span>
        }
        <span class="t"><span data-u>{{ b.title }}</span><small><span data-u>{{ b.author || '' }}</span>{{ b.pages ? ' · ' + (b.pages | arNum) + ' صفحة' : '' }}</small></span><button class="btn ghost" (click)="repo.start(b)">ابدأ</button><app-row-actions [name]="b.title" (edit)="books.edit(b)" (remove)="repo.remove(b)" /></div>
    } @empty {
      <div class="empty">القايمة فاضية.</div>
    }
  `,
})
export class WantListCardComponent {
  protected readonly repo = inject(ReadingRepository);
  protected readonly want = this.repo.want;
}

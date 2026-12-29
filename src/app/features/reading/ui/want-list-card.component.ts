import { Component, computed, inject } from '@angular/core';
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
      <div class="row"><span class="t"><span data-u>{{ b.title }}</span><small><span data-u>{{ b.author || '' }}</span>{{ b.pages ? ' · ' + (b.pages | arNum) + ' صفحة' : '' }}</small></span><button class="btn ghost" (click)="repo.start(b)">ابدأ</button><app-row-actions [name]="b.title" (edit)="books.edit(b)" (remove)="repo.remove(b)" /></div>
    } @empty {
      <div class="empty">القايمة فاضية.</div>
    }
  `,
})
export class WantListCardComponent {
  protected readonly repo = inject(ReadingRepository);
  protected readonly want = computed(() => this.repo.books().filter((b) => b.status === 'want'));
}

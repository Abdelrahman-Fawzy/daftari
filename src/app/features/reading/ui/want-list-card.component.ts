import { Component, inject } from '@angular/core';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { DragOrderDirective } from '../../../shared/directives/drag-order.directive';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { ReadingRepository } from '../data/reading.repository';
import { BookSheetComponent } from './book-sheet.component';

/** "عايز أقراه": books waiting to be started. */
@Component({
  selector: 'section[appWantListCard]',
  imports: [AddButtonComponent, ArNumPipe, BookSheetComponent, DragOrderDirective, RowActionsComponent],
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    <h2>عايز أقراه <small>{{ want().length | arNum }}</small><button appAdd="كتاب عايز أقراه" (click)="books.add('want')"></button></h2><app-book-sheet #books />
    <div appDragOrder (moved)="repo.moveWant($event.from, $event.to)">
    @for (b of want(); track b.k) {
      <div class="row" data-drag-row>
        @if (want().length > 1) {
          <button type="button" class="ordh" data-drag-handle title="اسحب عشان ترتّب" [attr.aria-label]="'رتّب ' + b.title + '، رقم ' + ($index + 1 | arNum) + '. اسحبه أو استخدم سهم فوق وتحت'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v.01M15 5v.01M9 12v.01M15 12v.01M9 19v.01M15 19v.01"/></svg><b>{{ $index + 1 | arNum }}</b></button>
        }
        <span class="t"><span data-u>{{ b.title }}</span><small><span data-u>{{ b.author || '' }}</span>{{ b.pages ? ' · ' + (b.pages | arNum) + ' صفحة' : '' }}</small></span><button class="btn ghost" (click)="repo.start(b)">ابدأ</button><app-row-actions [name]="b.title" (edit)="books.edit(b)" (remove)="repo.remove(b)" /></div>
    } @empty {
      <div class="empty">القايمة فاضية.</div>
    }
    </div>
  `,
})
export class WantListCardComponent {
  protected readonly repo = inject(ReadingRepository);
  protected readonly want = this.repo.want;
}

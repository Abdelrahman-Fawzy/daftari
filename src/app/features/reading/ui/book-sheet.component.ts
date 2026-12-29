import { Component, inject, signal } from '@angular/core';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { sheetState } from '../../../shared/components/sheet/sheet-state';
import { todayKey } from '../../../core/utils/date.utils';
import { ReadingRepository } from '../data/reading.repository';
import { Book, BookStatus, READING_CATEGORIES } from '../domain/reading.models';

/**
 * The book popup, to add or edit:
 *   <button appAdd="كتاب جديد" (click)="books.add('want')"></button>
 *   <app-book-sheet #books />
 */
@Component({
  selector: 'app-book-sheet',
  imports: [SheetComponent],
  host: { style: 'display:contents' },
  template: `
    <app-sheet [title]="form.item() ? 'عدّل الكتاب' : 'كتاب جديد'" [open]="form.isOpen()" (openChange)="form.change($event)">
      @if (form.isOpen()) {
        @let b = form.item();
        <form class="bform" (submit)="save($event)">
          <label class="fld"><span>اسم الكتاب</span><input type="text" name="title" [value]="b?.title || ''" required maxlength="80"></label>
          <label class="fld"><span>المؤلف (اختياري)</span><input type="text" name="author" [value]="b?.author || ''" maxlength="60"></label>
          <div class="cfg"><label class="fld"><span>عدد الصفحات</span><input type="number" name="pages" min="1" inputmode="numeric" [value]="b?.pages || ''"></label><label class="fld"><span>النوع</span><select name="cat">@for (c of cats; track c) {<option [selected]="c === b?.cat">{{ c }}</option>}</select></label></div>
          @if (!b) {
            <label class="fld"><span>حالة الكتاب</span><select name="status" (change)="status.set($any($event.target).value)">@for (s of statuses; track s[0]) {<option [value]="s[0]" [selected]="s[0] === status()">{{ s[1] }}</option>}</select></label>
            @if (status() === 'reading') {
              <label class="fld"><span>لو بادئ فيه من قبل كده، إنت واقف عند صفحة كام؟</span><input type="number" name="cur" min="0" inputmode="numeric" placeholder="سيبها فاضية لو لسه هتبدأ"></label>
            }
          }
          @if (status() === 'done') {
            <label class="fld"><span>خلصته إمتى؟ (اختياري)</span><input type="date" name="fin" [max]="today" [value]="b?.finished || ''"></label>
          }
          <button class="btn">{{ b ? 'احفظ' : 'ضيف' }}</button>
        </form>
      }
    </app-sheet>
  `,
})
export class BookSheetComponent {
  private readonly repo = inject(ReadingRepository);
  protected readonly cats = READING_CATEGORIES;
  protected readonly statuses: Array<[BookStatus, string]> = [['reading', 'بقراه دلوقتي'], ['want', 'عايز أقراه بعدين'], ['done', 'خلصته قبل كده']];
  protected readonly form = sheetState<Book>();
  protected readonly status = signal<BookStatus>('reading');
  protected readonly today = todayKey();

  add(status: BookStatus): void {
    this.status.set(status);
    this.form.add();
  }

  edit(b: Book): void {
    this.status.set(b.status);
    this.form.edit(b);
  }

  /** Old: rSubmit 'book' */
  protected save(e: Event): void {
    e.preventDefault();
    const v = new FormData(e.target as HTMLFormElement), b = this.form.item();
    const text = (name: string) => String(v.get(name) ?? '').trim();
    if (!text('title')) return;
    const fields = { title: text('title'), author: text('author'), pages: parseInt(text('pages')) || 0, cat: text('cat'), finished: text('fin') };
    if (b) this.repo.editBook(b.k, fields);
    else this.repo.addBook({ ...fields, status: this.status(), cur: parseInt(text('cur')) || 0 });
    this.form.close();
  }
}

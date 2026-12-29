import { Component, computed, inject, input, output, signal } from '@angular/core';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { sheetState } from '../../../shared/components/sheet/sheet-state';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { arNum } from '../../../core/utils/number.utils';
import { ReadingRepository } from '../data/reading.repository';
import { Book, Quote, bookPercent } from '../domain/reading.models';
import { BookSheetComponent } from './book-sheet.component';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/**
 * One book being read: progress, "وصلت لصفحة كام؟", +5/+10/+20,
 * and (on the reading page only) finish / quotes / delete. Old: bookCard(b, k)
 *
 * Without `dayKey` it is the full card of the reading page; with `dayKey` it is the
 * small card of the daily view and pages are logged on that day.
 */
@Component({
  selector: 'div[appBookCard]',
  imports: [ZeroBadgeDirective, AddButtonComponent, BookSheetComponent, RowActionsComponent, SheetComponent, ArNumPipe],
  host: { class: 'bk' },
  template: `
    <div class="bkh"><div><b data-u>{{ book().title }}</b><small><span data-u>{{ book().author || '' }}</span>{{ book().author && book().cat ? ' · ' : '' }}{{ book().cat || '' }}</small></div><span class="big" style="font-size:26px">{{ percent() | arNum }}٪</span></div>
    <div class="bar"><span [style.width.%]="percent()"></span></div>
    <div class="bkm">{{ meta() }}</div>
    <form class="add" (submit)="savePage($event)"><input type="number" name="p" min="0" inputmode="numeric" placeholder="وصلت لصفحة كام؟" aria-label="وصلت لصفحة" style="flex:1 1 140px"><button class="btn">حفظ</button><div class="bks">@for (n of steps; track n) {<button type="button" class="btn ghost" (click)="repo.addToPage(book().k, n, dayKey())">+{{ n | arNum }}</button>}</div></form>
    @if (!dayKey()) {
      <div class="bka"><button class="btn ghost" (click)="repo.finish(book())">خلصته</button><button class="btn ghost" (click)="fixingStart.set(true)">قريت منه قبل النهارده؟</button><button class="btn ghost" [attr.aria-expanded]="quotesOpen()" (click)="toggleQuotes.emit()">ملاحظات واقتباسات ({{ quotes().length | arNum }})</button><app-row-actions [name]="book().title" (edit)="books.edit(book())" (remove)="repo.remove(book())" /></div>
      <app-book-sheet #books />
      <app-sheet title="قريت منه قبل النهارده؟" [(open)]="fixingStart">
        <form class="bform" (submit)="saveStart($event)"><label class="fld"><span>بدأت النهارده من صفحة كام؟</span><input type="number" name="from" min="0" inputmode="numeric" required [placeholder]="book().cur || 0"></label><p class="note" style="margin:0">اللي قبل الصفحة دي هيتحسب إنك قريته قبل كده، ومش هيدخل في قراءة النهارده. لو ماقريتش حاجة النهارده، اكتب الصفحة اللي إنت واقف عندها.</p><button class="btn">احفظ</button></form>
      </app-sheet>
      @if (quotesOpen()) {
        <div class="qs">
          <h3 class="msh">ملاحظات واقتباسات<button appAdd="اقتباس جديد" (click)="quote.add()"></button></h3>
          @for (x of quotes(); track $index) {
            <blockquote><span data-u>{{ x.text }}</span>@if (x.page) {<small>صفحة {{ x.page | arNum }}</small>}<span class="qa"><app-row-actions name="الاقتباس" (edit)="quote.edit({ x, i: $index })" (remove)="repo.removeQuote(book(), $index)" /></span></blockquote>
          } @empty {
            <div class="empty">لسه مفيش ملاحظات.</div>
          }
          <app-sheet [title]="quote.item() ? 'عدّل الاقتباس' : 'اقتباس جديد'" [open]="quote.isOpen()" (openChange)="quote.change($event)">
            @if (quote.isOpen()) {
              @let q = quote.item()?.x;
              <form class="bform" (submit)="saveQuote($event)"><label class="fld"><span>الاقتباس أو الفكرة</span><input type="text" name="text" [value]="q?.text || ''" required></label><label class="fld"><span>صفحة (اختياري)</span><input type="number" name="page" min="0" inputmode="numeric" [value]="q?.page || ''"></label><button class="btn">{{ q ? 'احفظ' : 'ضيف' }}</button></form>
            }
          </app-sheet>
        </div>
      }
    }
  `,
})
export class BookCardComponent {
  readonly book = input.required<Book>();
  /** Day to log pages on (daily view). Empty = the reading page. */
  readonly dayKey = input<string>();
  readonly quotesOpen = input(false);
  readonly toggleQuotes = output<void>();

  protected readonly repo = inject(ReadingRepository);
  protected readonly steps = [5, 10, 20];
  /** The quote being edited and its place in the list. */
  protected readonly quote = sheetState<{ x: Quote; i: number }>();
  protected readonly fixingStart = signal(false);

  protected readonly percent = computed(() => bookPercent(this.book()));
  protected readonly quotes = computed(() => this.book().q || []);

  /** "صفحة ٣٠ من ٢٠٠ · فاضل ١٧٠ صفحة · هتخلصه حوالي ..." */
  protected readonly meta = computed(() => {
    const b = this.book(), cur = b.cur || 0, eta = this.repo.eta(b);
    return `صفحة ${arNum(cur)} من ${b.pages ? arNum(b.pages) : '؟'}`
      + (b.pages ? ` · فاضل ${arNum(Math.max(0, b.pages - cur))} صفحة` : '')
      + (eta ? ' · ' + eta : '');
  });

  /** Old: rSubmit 'page' */
  protected savePage(e: Event): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const x = parseInt(String(new FormData(form).get('p') ?? ''));
    if (!isNaN(x)) this.repo.setPage(this.book().k, x, this.dayKey());
    form.reset();
  }

  protected saveStart(e: Event): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement, x = parseInt(String(new FormData(form).get('from') ?? ''));
    if (!isNaN(x)) this.repo.startTodayFrom(this.book(), x);
    form.reset();
    this.fixingStart.set(false);
  }

  /** Old: rSubmit 'quote' */
  protected saveQuote(e: Event): void {
    e.preventDefault();
    const v = new FormData(e.target as HTMLFormElement), o = this.quote.item();
    const text = String(v.get('text') ?? '').trim(), page = parseInt(String(v.get('page') ?? '')) || 0;
    if (!text) return;
    if (o) this.repo.editQuote(this.book().k, o.i, text, page);
    else this.repo.addQuote(this.book().k, text, page);
    this.quote.close();
  }
}

import { Component, input, output, signal } from '@angular/core';
import { SheetComponent } from '../sheet/sheet.component';

/**
 * The ⋮ at the end of anything the user typed. It opens a small menu with "عدّل" and "امسح"
 * in clear words, so the row itself stays quiet:
 *   <app-row-actions [name]="x.name" (edit)="form.edit(x)" (remove)="repo.remove(x.k)" />
 *
 * More choices go inside it as plain buttons, shown first:
 *   <app-row-actions ...><button type="button" (click)="repo.postpone(t.k)"><i>↷</i>أجّلها لبكره</button></app-row-actions>
 */
@Component({
  selector: 'app-row-actions',
  imports: [SheetComponent],
  host: { style: 'display:contents' },
  template: `
    <button type="button" class="rmore" title="تعديل وحذف" aria-haspopup="dialog" [attr.aria-label]="'خيارات ' + name()" (click)="open.set(true)"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5.5" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="12" cy="18.5" r="1.7" /></svg></button>
    <app-sheet [title]="name() || 'خيارات'" [(open)]="open">
      <div class="rmenu" (click)="open.set(false)">
        <ng-content />
        <button type="button" (click)="edit.emit()"><i aria-hidden="true">✎</i>عدّل</button>
        <button type="button" class="del" (click)="remove.emit()"><i aria-hidden="true">×</i>امسح</button>
      </div>
    </app-sheet>
  `,
})
export class RowActionsComponent {
  readonly name = input('');
  readonly edit = output<void>();
  readonly remove = output<void>();
  protected readonly open = signal(false);
}

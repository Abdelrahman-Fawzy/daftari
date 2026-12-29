import { Component, ElementRef, effect, input, model, viewChild } from '@angular/core';

/**
 * The add/edit popup (bottom sheet on phones), same markup as the old app's popForms().
 *
 *   <h2>المهام <button appAdd="مهمة جديدة" (click)="adding.set(true)"></button></h2>
 *   <app-sheet title="مهمة جديدة" [(open)]="adding">
 *     <form class="bform" (ngSubmit)="save()"> ... <button class="btn">ضيف</button></form>
 *   </app-sheet>
 *
 * Close it from the parent after saving: adding.set(false).
 */
@Component({
  selector: 'app-sheet',
  template: `
    <dialog #dialog class="psheet" (close)="closed()" (click)="closeOnBackdrop($event)">
      <div class="psh">
        <b>{{ title() }}</b>
        <button type="button" class="pcl" aria-label="اقفل" (click)="open.set(false)">×</button>
      </div>
      <ng-content />
    </dialog>
  `,
  host: { style: 'display:contents' },
})
export class SheetComponent {
  readonly title = input.required<string>();
  readonly open = model(false);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const d = this.dialog().nativeElement;
      if (this.open() && !d.open) {
        d.showModal();
        // On computers, put the cursor in the first field (like the old app).
        if (matchMedia('(hover:hover)').matches) {
          d.querySelector<HTMLElement>('form input:not([type=hidden]),form select,form textarea')?.focus();
        }
      }
      if (!this.open() && d.open) d.close();
    });
  }

  /** The event can come late, after the popup was opened again. */
  protected closed(): void {
    if (!this.dialog().nativeElement.open) this.open.set(false);
  }

  protected closeOnBackdrop(e: MouseEvent): void {
    if (e.target === this.dialog().nativeElement) this.open.set(false);
  }
}

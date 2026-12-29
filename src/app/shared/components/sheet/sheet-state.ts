import { computed, signal } from '@angular/core';

/**
 * One popup used for both adding and editing.
 *
 *   protected readonly form = sheetState<Debt>();
 *
 *   <button appAdd="دين جديد" (click)="form.add()"></button>
 *   <app-sheet title="..." [open]="form.isOpen()" (openChange)="form.change($event)">
 *     @if (form.isOpen()) { @let x = form.item(); <form>...</form> }
 *   </app-sheet>
 *
 * `item()` is what is being edited, or null when adding. The form is made again
 * every time the popup opens, so it never keeps old values.
 */
export function sheetState<T>() {
  const value = signal<{ item: T | null } | null>(null);
  return {
    isOpen: computed(() => value() !== null),
    item: computed(() => value()?.item ?? null),
    add: () => value.set({ item: null }),
    edit: (item: T) => value.set({ item }),
    close: () => value.set(null),
    change: (open: boolean) => { if (!open) value.set(null); },
  };
}

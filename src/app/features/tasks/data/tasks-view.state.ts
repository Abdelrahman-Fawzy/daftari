import { Injectable, signal } from '@angular/core';

/**
 * UI state shared by all task rows (only one task is open at a time, on any page).
 * Root service like the old module variables, so it survives leaving the page.
 */
@Injectable({ providedIn: 'root' })
export class TasksViewState {
  /** Key of the opened task. Old: tOpen */
  readonly openId = signal<string | null>(null);
  /** Category filter, '' = all. Old: tCat */
  readonly category = signal('');

  toggleOpen(k: string): void {
    this.openId.update((o) => (o === k ? null : k));
  }
}

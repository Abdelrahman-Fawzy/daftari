import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  text: string;
  /** When set, the toast shows "تراجع" that runs it. */
  undo?: () => void;
  /** Changes every time so the same text can show again. */
  id: number;
}

/** The old app's toast(msg, withUndo): one line at the bottom for 5 seconds. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly current = signal<ToastMessage | null>(null);
  private timer?: ReturnType<typeof setTimeout>;
  private id = 0;

  show(text: string, undo?: () => void): void {
    this.current.set({ text, undo, id: ++this.id });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.current.set(null), 5000);
  }

  runUndo(): void {
    this.current()?.undo?.();
    this.current.set(null);
  }
}

import { Injectable, signal } from '@angular/core';
import { WirdKind } from '../domain/wird-schedule';

/**
 * Screen state that must survive re-renders and page changes (old module-level
 * qrSel, qrOpen, qrDtO, qrSetOpen, qrJzOpen). Shared by the home card and the Quran page.
 */
@Injectable({ providedIn: 'root' })
export class QuranUiState {
  /** Ratings picked on page chips before "خلصت المراجعة": page -> 2 or 3 (old qrSel) */
  readonly picked = signal<Record<number, number>>({});
  /** Page whose details are open (old qrOpen) */
  readonly openPage = signal<number | null>(null);
  /** Open "علّم الصفحات اللي غلطت فيها" lists, by group id (old qrDtO) */
  readonly openChipLists = signal<ReadonlySet<string>>(new Set());
  /** "عدّل الأجزاء المحفوظة" details (old qrJzOpen) */
  readonly juzEditOpen = signal(false);

  /** The list shown in "جدول الأوراد" */
  readonly scheduleKind = signal<WirdKind>('review');

  /** Brings the review's or the tilawa's schedule into view (Quran page). */
  showSchedule(kind: WirdKind): void {
    this.scheduleKind.set(kind);
    setTimeout(() => document.getElementById('qsched')?.scrollIntoView({ block: 'start' }));
  }

  /** A chip tap: متقنة -> فيها غلطات -> نسيتها -> متقنة (old 'qrc') */
  cycleRating(p: number): void {
    this.picked.update((s) => {
      const next = { ...s }, r = ((next[p] || 1) % 3) + 1;
      if (r === 1) delete next[p];
      else next[p] = r;
      return next;
    });
  }

  clearPicked(pages: number[]): void {
    this.picked.update((s) => {
      const next = { ...s };
      pages.forEach((p) => delete next[p]);
      return next;
    });
  }

  setChipListOpen(id: string, open: boolean): void {
    this.openChipLists.update((s) => {
      const next = new Set(s);
      if (open) next.add(id);
      else next.delete(id);
      return next;
    });
  }
}

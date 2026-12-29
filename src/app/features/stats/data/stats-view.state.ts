import { Injectable, computed, signal } from '@angular/core';
import { addDays, toDayKey } from '../../../core/utils/date.utils';
import { CompareMode, CustomRange, Period, periodRange, shiftPeriod } from '../domain/periods';

/** A backup file read and waiting for "أيوه رجّعها". Old: stImp */
export interface PendingImport {
  d: Record<string, Record<string, unknown>>;
  ks: string[];
  at?: string;
}

/**
 * What the stats page is showing. Root-provided so it stays when the user
 * leaves the page and comes back (the old module-level variables).
 */
@Injectable({ providedIn: 'root' })
export class StatsViewState {
  /** Old: sp */
  readonly period = signal<Period>('month');
  /** A day inside the shown period. Old: sa */
  readonly anchor = signal(new Date());
  /** Old: stF / stT */
  readonly custom = signal<CustomRange>({ from: null, to: null });
  /** Old: stCmp */
  readonly compare = signal<CompareMode>('prev');

  /** Old: stImp */
  readonly pendingImport = signal<PendingImport | null>(null);
  /** Show the backup as text to copy by hand. Old: stBk */
  readonly showBackupText = signal(false);
  /** Show the report as text to copy by hand. Old: stRepShow */
  readonly showReportText = signal(false);

  /** [first day, last day] of the shown period. */
  readonly range = computed(() => periodRange(this.period(), this.anchor(), this.custom()));

  /** Old: data-a="sp" */
  setPeriod(p: Period): void {
    this.period.set(p);
  }

  /** Old: stShift(n). Moves the period n steps (the custom period moves by its own length). */
  shift(n: number): void {
    if (this.period() === 'custom') {
      const [f, t] = periodRange('custom', this.anchor(), this.custom()), L = Math.round((t.getTime() - f.getTime()) / 864e5) + 1;
      this.custom.set({ from: toDayKey(addDays(f, L * n)), to: toDayKey(addDays(t, L * n)) });
    } else this.anchor.set(shiftPeriod(this.period(), this.anchor(), n));
  }

  /** Old: data-a="snow" */
  goNow(): void {
    this.anchor.set(new Date());
  }
}

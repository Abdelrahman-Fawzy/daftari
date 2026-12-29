import { Injectable, inject } from '@angular/core';
import { StorageService } from '../storage/storage.service';

/**
 * Everything recorded on one day is saved together under "d-2026-12-17".
 * Each feature owns its own fields, for example:
 *   p prayers · m in the mosque · s sunnah · n nafl · tm/az/tk/kh prayer quality
 *   h habits · q quran · ql qiyam · ...
 * Always change a day through `update`, which keeps the other features' fields.
 */
export interface DayRecord {
  p: Record<string, boolean>;
  h: Record<string, unknown>;
  [field: string]: any;
}

const emptyDay = (): DayRecord => ({ p: {}, h: {} });

@Injectable({ providedIn: 'root' })
export class DayRecordRepository {
  private readonly storage = inject(StorageService);

  /** The old app's dayDoc(k). Read-only: do not change the returned object. */
  get(dayKey: string): DayRecord {
    return this.storage.get<DayRecord>('d-' + dayKey) ?? emptyDay();
  }

  /** The old app's dd(k) + put('d-'+k, x): change a deep copy and save it. */
  update(dayKey: string, change: (day: DayRecord) => DayRecord | void): void {
    const copy = structuredClone(this.get(dayKey));
    copy.p ??= {};
    copy.h ??= {};
    const result = change(copy);
    this.storage.put('d-' + dayKey, result ?? copy);
  }
}

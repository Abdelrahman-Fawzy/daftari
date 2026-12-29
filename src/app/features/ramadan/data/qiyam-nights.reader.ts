import { Injectable, inject } from '@angular/core';
import { DayRecordRepository } from '../../../core/day/day-record.repository';
import { QiyamNight } from '../domain/ramadan.models';

/** Ayat → level 0..3 (old qlLv). */
const qiyamLevel = (a: number) => (a >= 1000 ? 3 : a >= 100 ? 2 : a >= 10 ? 1 : 0);

/**
 * Read-only view of the qiyam recorded on a night (saved on the day record).
 * TODO(api): use qiyam.api.ts when it exists. Old: qlGet
 */
@Injectable({ providedIn: 'root' })
export class QiyamNightsReader {
  private readonly days = inject(DayRecordRepository);

  get(nightKey: string): QiyamNight {
    const d = this.days.get(nightKey);
    const a: number = d['ql']?.a || 0, r: number = d['nr']?.q || 0, w = !!d['n']?.w;
    return { a, r, w, p: !!d['n']?.q || a > 0 || r > 0, lv: qiyamLevel(a) };
  }
}

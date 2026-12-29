import { Injectable, computed, inject } from '@angular/core';
import { SettingsService } from '../../../core/settings/settings.service';
import { StorageService } from '../../../core/storage/storage.service';
import { todayKey } from '../../../core/utils/date.utils';
import { FastRecord, RamadanConfig, RamadanRange, WhiteDaysInfo, isFasting, ramadanRange, whiteDaysInfo } from '../domain/fasting';
import { WeightRepository } from './weight.repository';

/**
 * Fasting days for the meal plan and the white days (old wFastOn, g58Event 'wfs', wbCard).
 * The choice is saved in the Ramadan day record "rd-<day>" as `fs` (same as the old app).
 */
@Injectable({ providedIn: 'root' })
export class FastingService {
  private readonly storage = inject(StorageService);
  private readonly settings = inject(SettingsService);
  private readonly weight = inject(WeightRepository);

  /**
   * This year's Ramadan (old rmInfo, start and length only). Recomputed when "rm-cfg" changes.
   * TODO(api): use ramadan.api.ts when the Ramadan port exposes it.
   */
  private ramadan(): RamadanRange | null {
    const c = this.storage.get<RamadanConfig>('rm-cfg') ?? {}, sig = todayKey() + JSON.stringify(c);
    // Finding Ramadan walks up to 400 days, so keep the answer for today + these settings.
    if (this.cache?.sig !== sig) this.cache = { sig, value: ramadanRange(c) };
    return this.cache.value;
  }
  private cache?: { sig: string; value: RamadanRange | null };

  /** Old rd(k). TODO(api): use ramadan.api.ts */
  private record(dayKey: string): FastRecord {
    return this.storage.get<FastRecord>('rd-' + dayKey) ?? {};
  }

  /** Old wFastOn(k, def) */
  isFasting(dayKey: string, def: boolean): boolean {
    return isFasting(this.record(dayKey), this.ramadan(), dayKey, def);
  }

  /** Old 'wfs' (rdSet(k, o => o.fs = ...)): "هصوم" / "مش هصوم". */
  setFasting(dayKey: string, on: boolean): void {
    this.storage.put('rd-' + dayKey, { ...this.record(dayKey), fs: on });
  }

  /** Old wbCard(k) data, null = no card that day. */
  whiteDays(dayKey: string): WhiteDaysInfo | null {
    return whiteDaysInfo(dayKey, this.ramadan(), (k) => this.record(k).fs === true);
  }

  /** The white days card says the meal plan splits on fasting days (when the weight plan is on). */
  readonly showMealNote = computed(() => this.settings.isSectionOn('weight') && this.weight.isSet());
}

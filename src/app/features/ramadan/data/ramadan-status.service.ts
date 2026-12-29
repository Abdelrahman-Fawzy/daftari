import { Injectable, computed, effect, inject } from '@angular/core';
import { SettingsService } from '../../../core/settings/settings.service';
import { CalendarService } from '../../../core/state/calendar.service';
import { RAMADAN_WORDS, countText } from '../domain/ramadan-text';
import { RamadanClock } from './ramadan-clock.service';
import { RamadanStore } from './ramadan.store';

/**
 * What the app frame needs from Ramadan (old rmActive() and rmTick()).
 *   active() – true in Sha'ban/Ramadan/Shawwal or while make-up fasts are left (adds the tab)
 *   pill()   – text of the small link in the header (#rmPill), or null to hide it
 *   pillParts() – the same split in two, like the old markup <span>label</span><b>value</b>
 * It also puts class "rmz" on <body> during Ramadan (lanterns in the header).
 */
@Injectable({ providedIn: 'root' })
export class RamadanStatusService {
  private readonly store = inject(RamadanStore);
  private readonly clock = inject(RamadanClock);
  private readonly settings = inject(SettingsService);
  private readonly cal = inject(CalendarService);

  readonly active = this.store.active;

  /** It is Ramadan now and the section is on. */
  private readonly inRamadan = computed(() => this.store.info()?.phase === 'ram' && this.settings.isSectionOn('ramadan'));

  /** Old rmTick(): the countdown on today's page in Ramadan, otherwise days left to Ramadan. */
  readonly pillParts = computed<{ label: string; value: string } | null>(() => {
    if (this.inRamadan() && this.cal.dayKey() === this.clock.todayKey()) {
      const c = this.clock.countdown();
      return { label: c.lab.split(' (')[0], value: c.txt };
    }
    const n = this.settings.isSectionOn('ramadan') && this.store.info()?.phase !== 'ram' ? this.store.daysToRamadan() : 0;
    return n > 0 ? { label: 'فاضل على رمضان', value: countText(n, RAMADAN_WORDS.day) } : null;
  });

  readonly pill = computed<string | null>(() => {
    const p = this.pillParts();
    return p ? p.label + ' ' + p.value : null;
  });

  constructor() {
    effect(() => document.body.classList.toggle('rmz', this.inRamadan()));
  }
}

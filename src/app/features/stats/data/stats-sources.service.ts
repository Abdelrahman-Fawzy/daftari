import { Injectable, computed, inject } from '@angular/core';
import { DayRecord, DayRecordRepository } from '../../../core/day/day-record.repository';
import { SettingsService } from '../../../core/settings/settings.service';
import { StorageService } from '../../../core/storage/storage.service';
import { toDayKey } from '../../../core/utils/date.utils';
import { PRAYERS } from '../../prayer/prayer.api';
import { ReadingRepository } from '../../reading/reading.api';
import { StudyRepository } from '../../study/study.api';
import { DayAreas, DayScoreService } from './day-score.service';

/** Sunnah rakahs per id (12 in total). TODO(api): use prayer.api.ts (SUNNAH_LIST / sunnahRakahs are not exported). Old: SNL */
const SUNNAH_RAKAHS: Array<[string, number]> = [['fb', 2], ['zb', 4], ['za', 2], ['ma', 2], ['ia', 2]];
/** TODO(api): use prayer.api.ts (DEFAULT_NAFL is not exported). Old: NDEF */
const DEFAULT_NAFL = [{ id: 'w', name: 'الوتر' }, { id: 'q', name: 'قيام الليل' }];

/**
 * What the stats read from the other sections, in one place, with the day
 * scores cached until anything is saved (the old SCC cache, cleared on render).
 */
/** Is there any number, tick or text inside? Unticking leaves empty objects behind. */
function hasValue(v: unknown): boolean {
  return v && typeof v === 'object' ? Object.values(v).some(hasValue) : !!v;
}

@Injectable({ providedIn: 'root' })
export class StatsSources {
  private readonly storage = inject(StorageService);
  private readonly settings = inject(SettingsService);
  private readonly days = inject(DayRecordRepository);
  private readonly dayScore = inject(DayScoreService);
  readonly reading = inject(ReadingRepository);
  readonly study = inject(StudyRepository);

  /** A new empty cache every time anything is saved. */
  private readonly cache = computed(() => {
    this.storage.all();
    return new Map<string, DayAreas>();
  });

  /** Days the user really recorded something on: a day record that isn't empty, pages, study, money, azkar or a finished task. */
  private readonly recordedDays = computed(() => {
    const days = new Set<string>();
    for (const [key, v] of this.storage.all()) {
      const { k: _, ...fields } = v as Record<string, unknown>;
      if (/^[dj]-\d/.test(key) && hasValue(fields)) days.add(key.slice(2));
      else if (/^r-\d/.test(key) && this.reading.pagesOn(key.slice(2))) days.add(key.slice(2));
      else if (key.startsWith('x-') && fields['date']) days.add(String(fields['date']));
      else if (key.startsWith('t-') && fields['done'] && fields['doneAt']) days.add(String(fields['doneAt']));
    }
    for (const [k, min] of Object.entries(this.study.minutesByDay())) if (min) days.add(k);
    return days;
  });

  recorded(k: string): boolean {
    return this.recordedDays().has(k);
  }

  /** Old: fk0 / firstK. The first day anything was recorded (today if nothing older). */
  readonly firstKey = computed(() => {
    let m = toDayKey(new Date());
    for (const k of this.storage.keys()) if (k.startsWith('d-') && k.slice(2) < m && this.recorded(k.slice(2))) m = k.slice(2);
    return m;
  });

  /** Old: hasS */
  readonly hasStudy = computed(() => this.study.plans().length > 0 || this.study.sessions().length > 0);

  /** Old: stAreas(k), cached. */
  areas(k: string): DayAreas {
    const m = this.cache();
    let v = m.get(k);
    if (!v) { v = this.dayScore.areas(k); m.set(k, v); }
    return v;
  }

  /** Old: dayScore(k) */
  score(k: string): number {
    return this.areas(k).score;
  }

  /** Old: dayDoc(k) */
  day(k: string): DayRecord {
    return this.days.get(k);
  }

  /** Old: rDay(k) */
  pages(k: string): number {
    return this.reading.pagesOn(k);
  }

  /** Old: sBy()[k] || 0 */
  studyMinutes(k: string): number {
    return this.study.minutesByDay()[k] || 0;
  }

  /* ---------- prayer reading (old 02-helpers) ---------- */

  /** Old: mosq(d, p) */
  inMosque(d: DayRecord, p: string): boolean {
    return this.settings.isMale() && !!(d.p?.[p] && d['m']?.[p]);
  }

  /** Old: sunR(d) */
  sunnahRakahs(d: DayRecord): number {
    return SUNNAH_RAKAHS.reduce((t, [id, r]) => t + (d['s']?.[id] ? r : 0), 0);
  }

  /** Old: NT() — [id, name] of the user's nafl prayers. */
  naflList(): Array<[string, string]> {
    const list = (this.settings.settings()['nafl'] as Array<{ id: string; name: string }> | undefined) ?? DEFAULT_NAFL;
    return list.map((x) => [x.id, x.name]);
  }

  /** Old: nt(d, id) */
  naflDone(d: DayRecord, id: string): boolean {
    return !!d['n']?.[id];
  }

  /** Prayers done that day (of 5). */
  prayedCount(d: DayRecord): number {
    return PRAYERS.filter(([p]) => d.p?.[p]).length;
  }
}

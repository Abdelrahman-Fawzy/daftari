import { Injectable, computed, inject } from '@angular/core';
import { StorageService } from '../../../core/storage/storage.service';
import { toDayKey } from '../../../core/utils/date.utils';
import { SettingsService, SectionId } from '../../../core/settings/settings.service';
import { HabitsService } from '../../habits/habits.api';
import { PrayerDayService } from '../../prayer/prayer.api';
import { QuranApi } from '../../quran/quran.api';
import { ReadingRepository } from '../../reading/reading.api';
import { StudyRepository } from '../../study/study.api';
import { TasksRepository } from '../../tasks/tasks.api';
import { WeightRepository } from '../../weight/weight.api';
import { toLevels } from '../domain/score-levels';

/** The areas that make up a day's score, in display order (old STA). */
export type AreaId = 'p' | 'q' | 'h' | 't' | 'r' | 's' | 'w';
export const AREAS: Array<[AreaId, string]> = [
  ['p', 'الصلاة'], ['q', 'القرآن'], ['h', 'العادات'], ['t', 'المهام'], ['r', 'القراءة'], ['s', 'المذاكرة'], ['w', 'الصحة'],
];
/** Which section each area belongs to (old SECA). */
export const AREA_SECTION: Record<AreaId, SectionId> = {
  p: 'prayer', q: 'quran', h: 'habits', t: 'tasks', r: 'reading', s: 'study', w: 'weight',
};
/** Default importance of each area, as values from LEVELS. */
export const DEFAULT_WEIGHTS: Record<AreaId, number> = { p: 30, q: 20, h: 20, t: 10, r: 10, s: 10, w: 10 };

/** Saved stats settings, record "st-cfg" (old stCfg). */
export interface StatsConfig {
  goal: number;
  w: Record<AreaId, number>;
  [field: string]: unknown;
}

/** Percent per area (null = doesn't count that day) plus the weighted score. */
export type DayAreas = Record<AreaId, number | null> & { score: number };

/**
 * The day's percentage (old stAreas / dayScore): each area's percent,
 * combined as a weighted average using the weights the user set in stats.
 */
@Injectable({ providedIn: 'root' })
export class DayScoreService {
  private readonly storage = inject(StorageService);
  private readonly settings = inject(SettingsService);
  private readonly prayer = inject(PrayerDayService);
  private readonly habits = inject(HabitsService);
  private readonly tasks = inject(TasksRepository);
  private readonly reading = inject(ReadingRepository);
  private readonly study = inject(StudyRepository);
  private readonly weight = inject(WeightRepository);
  private readonly quran = inject(QuranApi);

  readonly config = computed<StatsConfig>(() => {
    const c = this.storage.get<Partial<StatsConfig>>('st-cfg') ?? {};
    return { goal: 80, ...c, w: toLevels({ ...DEFAULT_WEIGHTS, ...(c.w ?? {}) }) } as StatsConfig;
  });

  setLevel(area: AreaId, value: number): void {
    const c = this.config();
    this.storage.put('st-cfg', { ...c, w: { ...c.w, [area]: value } });
  }

  setGoal(goal: number): void {
    this.storage.put('st-cfg', { ...this.config(), goal });
  }

  /** Old stAreas(k). Reads signals, so a computed() that calls it updates by itself. */
  areas(k: string): DayAreas {
    const tasks = (this.tasks.tasksByDay()[k] ?? []).filter(
      (t) => t.done || !(t.t && toDayKey(new Date(t.t)) >= k),
    );
    const study = this.study;
    const o: Record<AreaId, number | null> = {
      p: this.prayer.dayPercent(k),
      h: this.habits.dayPercent(k),
      t: tasks.length ? (tasks.filter((t) => t.done).length / tasks.length) * 100 : null,
      r: this.reading.hasBooks() ? Math.min(100, (this.reading.pagesOn(k) / Math.max(1, this.reading.config().daily)) * 100) : null,
      s: study.plans().length || study.sessions().length
        ? Math.min(100, ((study.minutesByDay()[k] || 0) / Math.max(1, study.config().daily)) * 100)
        : null,
      w: this.weight.healthPercent(k),
      q: this.quran.dayScore(k),
    };
    for (const [a] of AREAS) if (!this.settings.isSectionOn(AREA_SECTION[a])) o[a] = null;

    const w = this.config().w;
    let sum = 0, weights = 0;
    for (const [a] of AREAS) {
      const v = o[a];
      if (v != null && w[a] > 0) { sum += v * w[a]; weights += w[a]; }
    }
    return { ...o, score: weights ? Math.round(sum / weights) : 0 };
  }

  /** Old dayScore(k): 0-100. */
  score(k: string): number {
    return this.areas(k).score;
  }
}


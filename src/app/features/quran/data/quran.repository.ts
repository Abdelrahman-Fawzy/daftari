import { Injectable, computed, inject, untracked } from '@angular/core';
import { DayRecordRepository, DayRecord } from '../../../core/day/day-record.repository';
import { SettingsService } from '../../../core/settings/settings.service';
import { StorageService } from '../../../core/storage/storage.service';
import { addDays, fromDayKey, toDayKey, todayKey } from '../../../core/utils/date.utils';
import { juzOf } from '../domain/mushaf';
import { MemoryIndex, PageRecord, QuranConfig, QuranDay, QuranStatus, readConfig } from '../domain/quran.models';
import { buildIndex } from '../domain/review-plan';

/**
 * Reads and writes the Quran records ("qp-1".."qp-30", "q-cfg", "q-st", day field "q").
 * Everything here is a signal/computed, so the UI updates by itself after a save.
 */
@Injectable({ providedIn: 'root' })
export class QuranRepository {
  private readonly storage = inject(StorageService);
  private readonly days = inject(DayRecordRepository);
  private readonly settings = inject(SettingsService);

  /** Old qcfg(): null until the user sets the section up. */
  readonly config = computed<QuranConfig | null>(() => readConfig(this.storage.get<Partial<QuranConfig>>('q-cfg')));

  /** Old qst() */
  readonly status = computed<QuranStatus>(() => this.storage.get<QuranStatus>('q-st') ?? {});

  /** Old qrC(): every page record. */
  readonly index = computed<MemoryIndex>(() =>
    buildIndex([...Array(30)].map((_, i) => this.storage.get<{ p?: Record<string, PageRecord> }>('qp-' + (i + 1)))),
  );

  constructor() {
    // Old appMigr(): run once, after the current render (writes must not happen while rendering).
    queueMicrotask(() => untracked(() => this.migrate()));
  }

  page(p: number): PageRecord | null {
    return this.index().P[p] || null;
  }

  /** Old qrDay(k): a copy of the day's Quran record, safe to change. */
  day(k: string): QuranDay {
    const q = this.days.get(k)['q'];
    return q ? structuredClone(q) : {};
  }

  /** Old qrSetDay(k, q, extra): saves the day's Quran record (extra changes other day fields). */
  saveDay(k: string, q: QuranDay, extra?: (d: DayRecord) => void): void {
    this.days.update(k, (d) => {
      d['q'] = q;
      extra?.(d);
    });
  }

  /** Old qrSave(ch): saves changed pages (null = remove the page), grouped by juz doc. */
  savePages(ch: Record<number, PageRecord | null>): void {
    const byJuz: Record<number, Record<number, PageRecord | null>> = {};
    for (const p in ch) (byJuz[juzOf(+p)] ||= {})[+p] = ch[p];
    const entries: Array<[string, object]> = [];
    for (const j in byJuz) {
      const id = 'qp-' + j;
      const np: Record<string, PageRecord> = { ...(this.storage.get<{ p?: Record<string, PageRecord> }>(id)?.p || {}) };
      for (const p in byJuz[j]) {
        const v = byJuz[j][p];
        if (v) np[p] = v;
        else delete np[p];
      }
      entries.push([id, { p: np }]);
    }
    if (entries.length) this.storage.putMany(entries);
  }

  /** Old qrSetSt(o): merges into "q-st". */
  saveStatus(o: Partial<QuranStatus>): void {
    this.storage.put('q-st', { ...this.status(), ...o });
  }

  /** Saves "q-cfg" (merged with what is saved). */
  saveConfig(o: Partial<QuranConfig>, replace = false): void {
    const old = replace ? {} : this.storage.get<object>('q-cfg') || {};
    this.storage.put('q-cfg', { ...old, ...o });
  }

  /** Every saved day that has Quran data (for the best streak). */
  daysWithQuran(): Array<{ k: string; q: QuranDay }> {
    return this.storage
      .list<{ k: string; q?: QuranDay }>('d-')
      .filter((x) => !!x.q)
      .map((x) => ({ k: x.k, q: x.q! }));
  }

  /* ---------- migrations (old migQcut, migRsp) ---------- */

  private migrate(): void {
    try {
      this.migrateQuitCut();
      this.migrateReviewSpread();
    } catch {
      /* same as the old app: a failed migration never blocks the page */
    }
  }

  /** Old migQcut: remembers the day quit-habits started counting only "clean" days. */
  private migrateQuitCut(): void {
    if (this.storage.has('cfg') && !this.settings.settings()['qcut']) this.settings.update({ qcut: todayKey() });
  }

  /** Old migRsp: pages marked as known in bulk get due days spread over the coming days. */
  private migrateReviewSpread(): void {
    const c = this.config();
    if (!c || this.status().rsp) return;
    const C = this.index(), cap = Math.max(1, c.cap || 20), tk0 = todayKey();
    const L = C.mem.filter((p) => !C.P[p].l && !C.P[p].m).sort((a, b) => a - b);
    const ch: Record<number, PageRecord> = {};
    L.forEach((p, i) => { ch[p] = { ...C.P[p], due: toDayKey(addDays(fromDayKey(tk0), Math.floor(i / cap))) }; });
    if (L.length) this.savePages(ch);
    this.saveStatus({ rsp: 1 });
  }
}

import { Injectable, inject, signal } from '@angular/core';
import { StorageService } from '../../../core/storage/storage.service';
import { ToastService } from '../../../core/ui/toast.service';
import { JannahRecord, JannahTotals, JannahView } from '../domain/jannah.models';
import { dayTotals, sumTotals } from '../domain/jannah-totals';
import { OtherSectionsReader } from './other-sections.reader';

/** Toast shown when something new is planted, first match wins (old msg in jEvent). */
const GAIN_MESSAGES: Array<[keyof JannahTotals, string]> = [
  ['palace', '🏰 اتبنالك قصر في الجنة إن شاء الله'],
  ['house', '🏠 اتبنالك بيت في الجنة إن شاء الله'],
  ['gate', 'اتفتحتلك أبواب الجنة إن شاء الله'],
  ['palm', '🌴 اتغرستلك نخلة في الجنة'],
  ['tree', '🌳 اتغرستلك شجرة في الجنة'],
  ['kanz', '💎 كنز من كنوز الجنة'],
  ['fruit', 'في خُرفة الجنة إن شاء الله'],
  ['sea', 'اتحطت خطاياك ولو مثل زبد البحر إن شاء الله'],
  ['has', 'اتكتبتلك حسنات إن شاء الله'],
  ['dar', 'اترفعتلك ١٠ درجات إن شاء الله'],
  ['star', '⭐ علامة جديدة في جنتك'],
];

/**
 * Reads and saves "ابني جنتك" (records "j-<day>") and computes the garden.
 * All reads go through StorageService signals, so computed() using them updates by itself.
 */
@Injectable({ providedIn: 'root' })
export class JannahService {
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);
  private readonly others = inject(OtherSectionsReader);

  record(k: string): JannahRecord {
    return this.storage.get<JannahRecord>('j-' + k) || {};
  }

  /** How many times a dhikr was said that day. */
  count(k: string, id: string): number {
    return this.record(k).c?.[id] || 0;
  }

  isDone(k: string, id: string): boolean {
    return !!this.record(k).x?.[id];
  }

  /** The record exists and has something in it (shows "امسح كل أذكار وأعمال اليوم ده"). */
  hasAnything(k: string): boolean {
    const J = this.storage.get<JannahRecord>('j-' + k);
    return !!J && (Object.keys(J.c || {}).length > 0 || Object.keys(J.x || {}).length > 0);
  }

  /** What day k planted (old jDay). */
  dayTotals(k: string): JannahTotals {
    return dayTotals({
      record: this.record(k),
      auto: this.others.autoDeeds(k),
      ramadan: this.others.ramadanDay(k),
      ramadanDay: this.others.ramadanRecord(k),
    });
  }

  autoDeeds(k: string) {
    return this.others.autoDeeds(k);
  }

  /** Is day k in Ramadan (and the Ramadan section on)? */
  isRamadanDay(k: string): boolean {
    return !!this.others.ramadanDay(k)?.dayN;
  }

  /** Did the user fast this Ramadan day? */
  fastedRamadan(k: string): boolean {
    return this.others.ramadanRecord(k).f === 'y';
  }

  /** Old jSumT. */
  sumTotals(keys: string[]): JannahTotals {
    return sumTotals(keys.map((k) => this.dayTotals(k)));
  }

  /** Every day that has a jannah or day record, oldest first (old jAllKeys). */
  allDayKeys(): string[] {
    const s = new Set<string>();
    for (const k of this.storage.keys()) if (k.startsWith('j-') || k.startsWith('d-')) s.add(k.slice(2));
    return [...s].filter((k) => /^\d{4}-\d\d-\d\d$/.test(k)).sort();
  }

  // ----- Changes (old jEvent) -----

  /** "+١" (old data-a="jc"). */
  addOne(k: string, id: string): void {
    this.change(k, (c) => {
      c[id] = Math.max(0, (c[id] || 0) + 1);
      if (!c[id]) delete c[id];
    });
  }

  /** Typed count, Arabic digits allowed (old jcset). */
  setCount(k: string, id: string, typed: string): void {
    const v = parseInt(String(typed).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^0-9]/g, '')) || 0;
    this.change(k, (c) => {
      c[id] = Math.min(1e6, v);
      if (!c[id]) delete c[id];
    });
  }

  /** "مسح" (old jclr). */
  clearCount(k: string, id: string): void {
    this.change(k, (c) => { delete c[id]; });
  }

  /** Tick / untick a deed (old jx). */
  toggleDeed(k: string, id: string): void {
    this.change(k, (_c, x) => {
      if (x[id]) delete x[id];
      else x[id] = true;
    });
  }

  /** "امسح كل أذكار وأعمال اليوم ده" with undo (old jall + del). */
  clearDay(k: string): void {
    const old = this.storage.get('j-' + k);
    if (!old) return;
    this.storage.remove('j-' + k);
    this.toast.show('اتمسح: أذكار وأعمال اليوم', () => this.storage.put('j-' + k, old));
  }

  /** Saves the change and says what was planted. */
  private change(k: string, edit: (c: Record<string, number>, x: Record<string, boolean>) => void): void {
    const before = this.dayTotals(k), J = this.record(k);
    const c = { ...(J.c || {}) }, x = { ...(J.x || {}) };
    edit(c, x);
    this.storage.put('j-' + k, { c, x });
    const after = this.dayTotals(k);
    const gain = GAIN_MESSAGES.find(([t]) => after[t] > before[t]);
    if (gain) this.toast.show(gain[1]);
  }
}

import { Injectable, computed, signal } from '@angular/core';

/** Every saved record carries its own key in `k` (same as the old app). */
export interface StoredRecord {
  k: string;
  [field: string]: unknown;
}

/**
 * The ONLY place that reads and writes the browser's storage.
 *
 * Same format as the old app: localStorage["daftari-v1"] = { key: record, ... },
 * so a user's old data opens here as-is.
 *
 * Features never call this directly from components: each feature has a
 * repository in its `data/` folder that uses this service.
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  static readonly STORAGE_KEY = 'daftari-v1';

  private readonly records = signal<ReadonlyMap<string, StoredRecord>>(this.load());
  /** Read this inside computed() to re-run whenever anything is saved. */
  readonly all = this.records.asReadonly();

  /** Called after every write with the changed keys (used by sync). */
  private listeners: Array<(keys: string[]) => void> = [];

  get<T = StoredRecord>(key: string): T | undefined {
    return this.records().get(key) as T | undefined;
  }

  has(key: string): boolean {
    return this.records().has(key);
  }

  keys(): string[] {
    return [...this.records().keys()];
  }

  /** All records whose key starts with `prefix`, e.g. "t-" for tasks. */
  list<T = StoredRecord>(prefix: string): T[] {
    const out: T[] = [];
    for (const [k, v] of this.records()) if (k.startsWith(prefix)) out.push(v as T);
    return out;
  }

  listSignal<T = StoredRecord>(prefix: string) {
    return computed(() => this.list<T>(prefix));
  }

  put(key: string, value: object): void {
    this.write((m) => m.set(key, { ...value, k: key }), [key]);
  }

  putMany(entries: Array<[string, object]>): void {
    this.write((m) => entries.forEach(([k, v]) => m.set(k, { ...v, k })), entries.map(([k]) => k));
  }

  remove(key: string): void {
    this.write((m) => m.delete(key), [key]);
  }

  removeMany(keys: string[]): void {
    this.write((m) => keys.forEach((k) => m.delete(k)), keys);
  }

  /** Replaces everything (used by "مسح كل البيانات" and its undo, and by sync). */
  replaceAll(entries: Map<string, StoredRecord>, changedKeys: string[]): void {
    this.write((m) => { m.clear(); entries.forEach((v, k) => m.set(k, v)); }, changedKeys);
  }

  onWrite(listener: (keys: string[]) => void): void {
    this.listeners.push(listener);
  }

  /** Apply records that came from another device. Does not notify sync again. */
  applyRemote(entries: Array<[string, StoredRecord | null]>): void {
    const next = new Map(this.records());
    for (const [k, v] of entries) v === null ? next.delete(k) : next.set(k, v);
    this.records.set(next);
    this.persist(next);
  }

  private write(change: (m: Map<string, StoredRecord>) => void, keys: string[]): void {
    const next = new Map(this.records());
    change(next);
    this.records.set(next);
    this.persist(next);
    this.listeners.forEach((l) => l(keys));
  }

  private persist(m: ReadonlyMap<string, StoredRecord>): void {
    try {
      localStorage.setItem(StorageService.STORAGE_KEY, JSON.stringify(Object.fromEntries(m)));
    } catch {
      /* storage full or blocked: keep working in memory */
    }
  }

  private load(): Map<string, StoredRecord> {
    try {
      return new Map(Object.entries(JSON.parse(localStorage.getItem(StorageService.STORAGE_KEY) || '{}')));
    } catch {
      return new Map();
    }
  }
}

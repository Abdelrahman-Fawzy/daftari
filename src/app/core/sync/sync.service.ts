import { Injectable, computed, inject, signal } from '@angular/core';
import { StorageService, StoredRecord } from '../storage/storage.service';
import { arNum } from '../utils/number.utils';
import { SyncKeys, decrypt, deriveKeys, encrypt, generateCode, hashKey, normalizeCode } from './sync-crypto';
import {
  SYNC_ERRORS, SYNC_SKIP, SYNC_STORAGE_KEY, SyncState, isPlainObject, mergeRecords, newSyncState, syncErrorText,
  syncTime, unsentKeys,
} from './sync-rules';

/** One row the server sends back. */
interface ServerRow {
  u: number;
  v: { e: string };
}

/**
 * Sync between devices (old section "sync between devices": ySync & co).
 * Works only when the app is served over http(s) (e.g. on Vercel, with api/sync.js).
 *
 * Flow: every local write marks its keys (yMark) → a sync runs 1.2s later →
 * changed records are encrypted and POSTed to /api/sync → the server answers with
 * rows changed on other devices → they're decrypted and applied locally.
 */
@Injectable({ providedIn: 'root' })
export class SyncService {
  private readonly storage = inject(StorageService);

  /** Saved state (old Y). Mutated in place, then `touch()` updates the signals. */
  private state: SyncState = this.load();
  private keysCache: SyncKeys | null = null;
  private again = false;
  private timer?: ReturnType<typeof setTimeout>;
  private started = false;

  /** Bumped after every state change so the computed texts update. */
  private readonly version = signal(0);
  /** Old yBusy / yErr */
  readonly busy = signal(false);
  readonly error = signal('');

  /** Old yAvail: only when served over http(s), not from a file. */
  readonly available = /^https?:$/.test(location.protocol);

  readonly code = computed(() => (this.version(), this.state.code ?? ''));

  /** Old yNote: the line under every page. */
  readonly note = computed(() => {
    this.version();
    const err = this.error();
    if (!this.available || !this.state.code) return 'البيانات محفوظة على الجهاز ده بس.';
    if (this.busy()) return 'بيزامن…';
    if (err) return err === 'net' ? SYNC_ERRORS['net'] : 'المزامنة واقفة: ' + syncErrorText(err);
    return this.state.last ? 'متزامن · آخر مزامنة ' + syncTime(this.state.last) : 'لسه هيزامن…';
  });

  /** Old yStat: the status line in the sync card. */
  readonly status = computed(() => {
    this.version();
    const n = unsentKeys(this.state).length;
    if (this.busy()) return 'بيزامن دلوقتي…';
    if (this.error()) return syncErrorText(this.error());
    return (
      (this.state.last ? 'آخر مزامنة الساعة ' + syncTime(this.state.last) + '.' : 'لسه مازامنش.') +
      (n ? ' فيه ' + arNum(n) + ' تغيير مستني يتبعت.' : ' كل حاجة متبعتة.')
    );
  });

  readonly errorText = computed(() => syncErrorText(this.error()));

  /** Called once at startup by the app frame. */
  start(): void {
    if (this.started) return;
    this.started = true;
    this.storage.onWrite((keys) => keys.forEach((k) => this.mark(k)));
    addEventListener('visibilitychange', () => { if (!document.hidden) this.sync(); });
    addEventListener('online', () => { if (this.error() === 'net') this.error.set(''); this.sync(); });
    setInterval(() => { if (!document.hidden) this.sync(); }, 60000);
    setTimeout(() => this.sync(), 700);
  }

  /** Old: yEvent 'ygen' — new code for this device. */
  generate(): void {
    this.state = newSyncState(generateCode(), this.storage.keys());
    this.save();
    this.error.set('');
    this.sync();
  }

  /** Old: yEvent 'ylink' — join with a code from another device. Returns false if the code is too short. */
  link(typed: string): boolean {
    const c = normalizeCode(typed);
    if (c.length < 8) {
      this.error.set('code');
      return false;
    }
    this.state = newSyncState(c, this.storage.keys());
    this.save();
    this.error.set('');
    this.sync();
    return true;
  }

  /** Old: yEvent 'yoffY' — stop syncing on this device (data stays here and on the server). */
  stop(): void {
    this.state = { u: {}, sent: {} };
    this.save();
    this.error.set('');
  }

  /** Old: yMark — remember that a key changed here, and sync a moment later. */
  private mark(k: string): void {
    if (!this.state.code || k == null || SYNC_SKIP.has(k)) return;
    this.state.u[k] = Date.now();
    this.save();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.sync(), 1200);
  }

  /** Old: ySync — send local changes, receive the other devices' changes. */
  async sync(): Promise<void> {
    if (!this.available || !this.state.code) return;
    if (this.busy()) {
      this.again = true;
      return;
    }
    if (!navigator.onLine) {
      this.error.set('net');
      return;
    }
    this.busy.set(true);
    this.error.set('');
    try {
      // Old (v1) state: start over, everything here counts as "send on first sync".
      if (this.state.v !== 2) {
        this.state = newSyncState(this.state.code, this.storage.keys());
        this.save();
      }
      const keys = await this.getKeys();
      for (let round = 0; round < 30; round++) {
        await this.syncRound(keys);
        if (!unsentKeys(this.state).length) break;
      }
    } catch (e) {
      this.error.set((e as Error)?.message || 'error');
    }
    this.busy.set(false);
    this.touch();
    if (this.again) {
      this.again = false;
      setTimeout(() => this.sync(), 300);
    }
  }

  /** One request: up to 400 changed keys out, the server's newer rows in. */
  private async syncRound(keys: SyncKeys): Promise<void> {
    const s = this.state;
    const sending = unsentKeys(s).slice(0, 400);
    const changes: Record<string, { v: { e: string }; u: number }> = {};
    const stamps: Record<string, number> = {};
    for (const k of sending) {
      const v = this.storage.get(k);
      stamps[k] = s.u[k];
      changes[await hashKey(keys, k)] = { v: { e: await encrypt(keys, { k, v: v === undefined ? null : v }) }, u: stamps[k] };
    }

    let r: Response;
    try {
      r = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: keys.id, v: 2, since: s.since || 0, changes }),
      });
    } catch {
      throw new Error('net');
    }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || String(r.status));
    sending.forEach((k) => (s.sent[k] = stamps[k]));

    // Rows the server accepted from us just now come back too: skip them.
    const accepted = new Set<string>(j.acc || []);
    const apply: Array<[string, StoredRecord | null]> = [];
    for (const [h, row] of Object.entries((j.rows || {}) as Record<string, ServerRow>)) {
      if (!row || typeof row.u !== 'number' || accepted.has(h) || !row.v || typeof row.v.e !== 'string') continue;
      let d: { k?: unknown; v?: Record<string, unknown> | null };
      try {
        d = await decrypt(keys, row.v.e);
      } catch {
        continue;
      }
      const k = d?.k;
      if (typeof k !== 'string' || SYNC_SKIP.has(k)) continue;
      // Changed here after the server's copy: ours wins.
      if (s.u[k] != null && s.u[k] > row.u) continue;
      const cur = this.storage.get(k);
      const incoming: StoredRecord | undefined = d.v == null ? undefined : { ...d.v, k };
      // First join: both devices had this item → keep entries from both and send the result back.
      if (s.u[k] === -1 && isPlainObject(cur) && isPlainObject(incoming)) {
        const merged = mergeRecords(cur, incoming) as StoredRecord;
        if (JSON.stringify(merged) !== JSON.stringify(incoming)) {
          apply.push([k, merged]);
          s.u[k] = Date.now();
          continue;
        }
      }
      s.u[k] = row.u;
      s.sent[k] = row.u;
      if (JSON.stringify(cur) === JSON.stringify(incoming)) continue;
      apply.push([k, incoming ?? null]);
    }
    // Saved without marking them again (they came from the server).
    if (apply.length) this.storage.applyRemote(apply);

    s.since = Math.max(0, (j.now || 0) - 60000);
    s.last = Date.now();
    this.save();
  }

  private async getKeys(): Promise<SyncKeys> {
    if (this.keysCache && this.keysCache.code === this.state.code) return this.keysCache;
    return (this.keysCache = await deriveKeys(this.state.code!));
  }

  /** Old: ySave */
  private save(): void {
    try {
      localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      /* storage blocked: keep working in memory */
    }
    this.touch();
  }

  private touch(): void {
    this.version.update((v) => v + 1);
  }

  private load(): SyncState {
    let y: Partial<SyncState> = {};
    try {
      y = JSON.parse(localStorage.getItem(SYNC_STORAGE_KEY) || 'null') || {};
    } catch {
      /* broken JSON: start empty */
    }
    return { ...y, u: y.u || {}, sent: y.sent || {} };
  }
}

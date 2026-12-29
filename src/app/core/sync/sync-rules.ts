/** Plain sync rules and texts (no Angular). */

/** Local data that is never synced: the study timer and UI state (old YSKIP). */
export const SYNC_SKIP = new Set(['pomo', 'ui']);

/** Where the sync state lives (kept outside "daftari-v1", same as the old app). */
export const SYNC_STORAGE_KEY = 'daftari-sync';

/**
 * Saved sync state (old Y).
 *  u[key]    = when the key last changed here (-1 = existed before joining, not sent yet)
 *  sent[key] = the u value the server already has
 *  since     = ask the server only for rows newer than this
 */
export interface SyncState {
  code?: string;
  v?: number;
  u: Record<string, number>;
  sent: Record<string, number>;
  since?: number;
  last?: number;
}

/** Error code → message (old YERR). */
export const SYNC_ERRORS: Record<string, string> = {
  code: 'الكود لازم يكون ٨ حروف أو أكتر.',
  badcode: 'الكود ده مش متسجل في Vercel. اطلب من صاحب الموقع يضيفه.',
  full: 'مساحة المزامنة بتاعتك اتملت.',
  crypto: 'المتصفح ده قديم ومش بيدعم التشفير. حدّثه وجرّب تاني.',
  id: 'حصلت مشكلة في الكود، جرّب تاني.',
  nodb: 'قاعدة البيانات مش متوصلة بالمشروع في Vercel (Storage ← Upstash).',
  db: 'قاعدة البيانات مش بترد دلوقتي، هجرب تاني لوحدي.',
  '404': 'ملف المزامنة مش مرفوع. ارفع الفولدر كله ومعاه فولدر api.',
  net: 'مفيش نت دلوقتي. هيزامن لوحده أول ما النت يرجع.',
};

/** Old: yErrTxt */
export const syncErrorText = (err: string) => SYNC_ERRORS[err] || 'حصلت مشكلة: ' + err;

/** Old: yTime */
export const syncTime = (t: number) => new Date(t).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });

/** Keys changed here that the server doesn't have yet (old yLeft). */
export const unsentKeys = (s: SyncState) => Object.keys(s.u).filter((k) => !(s.sent[k] >= s.u[k]));

/** Old: yObj */
export const isPlainObject = (o: unknown): o is Record<string, unknown> => !!o && typeof o === 'object' && !Array.isArray(o);

/**
 * Old: yMerge. Used on the first join only: keep both devices' entries for the
 * same item; the server's value wins where both set one.
 */
export function mergeRecords(a: Record<string, unknown>, b: Record<string, unknown>): Record<string, unknown> {
  const o: Record<string, unknown> = { ...a };
  for (const k in b) {
    const x = a[k], y = b[k];
    o[k] = isPlainObject(x) && isPlainObject(y) ? mergeRecords(x, y) : y;
  }
  return o;
}

/** A fresh state for a code: every existing local key is marked "send on first sync". */
export function newSyncState(code: string, localKeys: string[]): SyncState {
  const s: SyncState = { code, v: 2, u: {}, sent: {}, since: 0 };
  for (const k of localKeys) if (!SYNC_SKIP.has(k)) s.u[k] = -1;
  return s;
}

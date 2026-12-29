/**
 * End-to-end encryption for sync (old yKeys, yHK, yEnc, yDec, yGen, yNorm).
 *
 * The code never leaves the device: from it we derive
 *   - an AES key that encrypts every record,
 *   - an HMAC key that hides the record keys ("d-2026-12-17" → random-looking hash),
 *   - the account id the server sees.
 * The parameters (salt, iterations, byte ranges) MUST stay the same as the old app,
 * otherwise data that was already uploaded can't be read.
 */

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export interface SyncKeys {
  code: string;
  /** Account id sent to the server. */
  id: string;
  aes: CryptoKey;
  mac: CryptoKey;
  /** Cache: record key → its hash. */
  hashes: Map<string, string>;
}

const toHex = (b: ArrayBuffer | Uint8Array) =>
  [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

/** Old: yB64 (chunked so big records don't overflow the call stack). */
function toBase64(u: Uint8Array): string {
  let t = '';
  for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode.apply(null, Array.from(u.subarray(i, i + 32768)));
  return btoa(t);
}

/** Old: yUnB64 */
const fromBase64 = (t: string) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));

/** Old: yKeys — PBKDF2(code) → 96 bytes: [0,32) AES, [32,64) HMAC, [64,96) id. */
export async function deriveKeys(code: string): Promise<SyncKeys> {
  const subtle = window.crypto?.subtle;
  if (!subtle) throw new Error('crypto');
  const base = await subtle.importKey('raw', encoder.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(
    await subtle.deriveBits(
      { name: 'PBKDF2', salt: encoder.encode('daftari-sync-v2'), iterations: 150000, hash: 'SHA-256' },
      base,
      768,
    ),
  );
  return {
    code,
    id: toHex(bits.slice(64, 96)),
    aes: await subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']),
    mac: await subtle.importKey('raw', bits.slice(32, 64), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']),
    hashes: new Map(),
  };
}

/** Old: yHK — the hashed record key the server stores. */
export async function hashKey(keys: SyncKeys, key: string): Promise<string> {
  let h = keys.hashes.get(key);
  if (!h) {
    h = toHex(await crypto.subtle.sign('HMAC', keys.mac, encoder.encode(key))).slice(0, 32);
    keys.hashes.set(key, h);
  }
  return h;
}

/** Old: yEnc — base64(iv[12] + AES-GCM(JSON)). */
export async function encrypt(keys: SyncKeys, value: unknown): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, keys.aes, encoder.encode(JSON.stringify(value))));
  const out = new Uint8Array(12 + ct.length);
  out.set(iv);
  out.set(ct, 12);
  return toBase64(out);
}

/** Old: yDec */
export async function decrypt(keys: SyncKeys, text: string): Promise<any> {
  const u = fromBase64(text);
  return JSON.parse(decoder.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, keys.aes, u.slice(12))));
}

/** Old: yGen — 20 random letters/digits (no look-alikes) as xxxx-xxxx-xxxx-xxxx-xxxx. */
export function generateCode(): string {
  const A = 'abcdefghjkmnpqrstuvwxyz23456789';
  const x = crypto.getRandomValues(new Uint8Array(20));
  return [...x].map((v, i) => (i && i % 4 === 0 ? '-' : '') + A[v % A.length]).join('');
}

/** Old: yNorm — a typed 20-char code gets the standard dashes and lower case; anything else stays as typed. */
export function normalizeCode(c: string): string {
  c = c.trim();
  const t = c.replace(/[\s-]/g, '');
  return /^[a-z0-9]{20}$/i.test(t) ? t.toLowerCase().match(/.{4}/g)!.join('-') : c;
}

// Daftari sync: one endpoint, no dependencies.
// Needs an Upstash Redis store connected to the Vercel project
// (it sets KV_REST_API_URL + KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN).
//
// Open to anyone (v2): the page encrypts every item on the device with a key made from the user's
// sync code, and sends only an id derived from that code. The server never sees the code or the
// data, so nobody (the site owner included) can read anyone's notebook, and nobody needs approval.
//
// Old clients (v1) send the code itself. Optional SYNC_CODE / SYNC_CODES limit which codes v1 accepts.
const crypto = require('crypto');

const DB_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const DB_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const ONLY = [process.env.SYNC_CODE || '', ...String(process.env.SYNC_CODES || '').split(/[,\s]+/)]
  .map((x) => x.trim()).filter(Boolean);
const MAX_ROWS = Number(process.env.SYNC_MAX_ROWS) || 20000; // items per person
const MAX_ROW = 300000; // characters per encrypted item

async function redis(cmds) {
  const r = await fetch(DB_URL.replace(/\/$/, '') + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + DB_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error('db ' + r.status);
  const out = await r.json();
  return out.map((x) => {
    if (x.error) throw new Error(x.error);
    return x.result;
  });
}
const parse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };

async function v2(b, res) {
  if (!/^[0-9a-f]{64}$/.test(b.id)) return res.status(400).json({ error: 'id' });
  const H = 'd2:' + b.id, Z = 'd2z:' + b.id, T = 'd2t:' + b.id;
  const since = Number(b.since) || 0;
  const ch = b.changes && typeof b.changes === 'object' ? b.changes : {};
  const keys = Object.keys(ch).filter((k) => /^[0-9a-f]{32}$/.test(k)).slice(0, 500);
  const now = Date.now();
  const acc = [], rows = {};

  const pre = [['GET', T]];
  if (keys.length) pre.push(['HMGET', H, ...keys], ['HLEN', H]);
  const [t, old, len] = await redis(pre);
  let last = Number(t) || 0;

  if (keys.length) {
    const fresh = keys.filter((k, i) => old[i] == null).length;
    if (len + fresh > MAX_ROWS) return res.status(413).json({ error: 'full' });
    const set = [], z = [];
    keys.forEach((k, i) => {
      const c = ch[k];
      if (!c || typeof c.u !== 'number' || !c.v || typeof c.v.e !== 'string' || c.v.e.length > MAX_ROW) return;
      const o = parse(old[i]);
      if (o && o.u >= c.u) { rows[k] = o; return; } // last write wins, per item
      set.push(k, JSON.stringify({ v: { e: c.v.e }, u: c.u, s: now }));
      z.push(now, k);
      acc.push(k);
    });
    if (set.length) {
      await redis([['HSET', H, ...set], ['ZADD', Z, ...z], ['SET', T, String(now)]]);
      last = now;
    }
  }

  if (last > since) {
    const [ks] = await redis([['ZRANGEBYSCORE', Z, '(' + since, '+inf']]);
    const want = (ks || []).filter((k) => !acc.includes(k) && !rows[k]);
    for (let i = 0; i < want.length; i += 1000) {
      const part = want.slice(i, i + 1000);
      const [vals] = await redis([['HMGET', H, ...part]]);
      part.forEach((k, j) => { const o = parse(vals[j]); if (o) rows[k] = o; });
    }
  }
  return res.status(200).json({ rows, acc, now });
}

async function v1(b, res) {
  const code = typeof b.code === 'string' ? b.code : '';
  if (code.length < 8 || code.length > 200) return res.status(400).json({ error: 'code' });
  if (ONLY.length && !ONLY.includes(code)) return res.status(403).json({ error: 'badcode' });

  const id = 'daftari:' + crypto.createHash('sha256').update('daftari|' + code).digest('hex');
  const since = Number(b.since) || 0;
  const changes = b.changes && typeof b.changes === 'object' ? b.changes : {};
  const keys = Object.keys(changes).filter((k) => k.length > 0 && k.length < 200).slice(0, 1000);

  const [flat] = await redis([['HGETALL', id]]);
  const cur = {};
  for (let i = 0; i + 1 < (flat || []).length; i += 2) {
    try { cur[flat[i]] = JSON.parse(flat[i + 1]); } catch {}
  }
  const now = Date.now();
  const set = [], acc = [], rej = [];
  for (const k of keys) {
    const c = changes[k];
    if (!c || typeof c.u !== 'number') continue;
    const old = cur[k];
    if (old && old.u >= c.u) { rej.push(k); continue; }
    const row = { v: c.v == null ? null : c.v, u: c.u, s: now };
    cur[k] = row;
    set.push(k, JSON.stringify(row));
    acc.push(k);
  }
  if (set.length) await redis([['HSET', id, ...set]]);
  const rows = {};
  for (const k in cur) if ((cur[k].s || 0) > since) rows[k] = cur[k];
  for (const k of rej) rows[k] = cur[k];
  return res.status(200).json({ rows, acc, now, n: Object.keys(cur).length });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!DB_URL || !DB_TOKEN) return res.status(500).json({ error: 'nodb' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
  if (!b || typeof b !== 'object') return res.status(400).json({ error: 'body' });
  try {
    return typeof b.id === 'string' ? await v2(b, res) : await v1(b, res);
  } catch (e) {
    return res.status(502).json({ error: 'db', detail: String((e && e.message) || e).slice(0, 200) });
  }
};

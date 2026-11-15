import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, composeMessage, dedupeKey, isD1LimitError, runWatch, notify, configProblems, LIMITS } from './usage-watch.mjs';

const lvl = (alerts, m) => alerts.find(a => a.metric === m).level;

test('ambang 70/90/100 persen untuk paket gratis', () => {
  const a = evaluate({ requests: 70_000, rowsRead: 4_500_000, rowsWritten: 100_000, dbBytes: 100 * 1048576 });
  assert.equal(lvl(a, 'requests'), 'waspada');
  assert.equal(lvl(a, 'rowsRead'), 'kritis');
  assert.equal(lvl(a, 'rowsWritten'), 'tercapai');
  assert.equal(lvl(a, 'dbBytes'), null);
});
test('ukuran database 500 MB: 350 MB waspada, 450 MB kritis', () => {
  assert.equal(lvl(evaluate({ dbBytes: 350 * 1048576 }), 'dbBytes'), 'waspada');
  assert.equal(lvl(evaluate({ dbBytes: 450 * 1048576 }), 'dbBytes'), 'kritis');
  assert.equal(LIMITS.free.dbBytes, 500 * 1048576);
});
test('paket berbayar: tanpa batas harian Cloudflare, tetapi ada anggaran lunak permintaan dan batas ukuran', () => {
  const a = evaluate({ requests: 9e9, rowsWritten: 9e9, dbBytes: 9 * 1024 ** 3 }, 'paid');
  assert.deepEqual(a.map(x => x.metric).sort(), ['dbBytes', 'requests']);
  assert.equal(a.find(x => x.metric === 'dbBytes').level, 'kritis');
  assert.equal(lvl(evaluate({ requests: 700_000 }, 'paid', 1_000_000), 'requests'), 'waspada');
});
test('angka tidak diketahui ditandai, bukan dianggap nol', () => {
  const a = evaluate({ requests: 10 });
  assert.ok(a.find(x => x.metric === 'rowsRead').unknown);
});
test('tanpa ambang terlewati tidak ada pesan', () => {
  assert.equal(composeMessage(evaluate({ requests: 10, rowsRead: 10, rowsWritten: 10, dbBytes: 10 }), 'free'), null);
});
test('pesan menyebut persentase, cara upgrade, dan jam reset WIB', () => {
  const m = composeMessage(evaluate({ rowsWritten: 95_000 }), 'free', new Date('2026-11-14T05:00:00Z'));
  assert.match(m, /KRITIS/); assert.match(m, /95%/); assert.match(m, /Workers Paid/); assert.match(m, /07:00 WIB/);
});
test('kunci dedupe per hari, metrik, dan tingkat', () => {
  const d = new Date('2026-11-14T05:00:00Z');
  assert.equal(dedupeKey({ metric: 'requests', level: 'waspada' }, d), 'alert:2026-11-14:requests:waspada');
});
test('mengenali galat batas D1', () => {
  assert.ok(isD1LimitError(new Error("Your account has exceeded D1's free tier daily row write limit. Upgrade to a paid plan")));
  assert.ok(isD1LimitError(new Error('Exceeded maximum DB size.')));
  assert.ok(!isD1LimitError(new Error('no such table')));
});
test('runWatch: kirim sekali, tidak mengulang di putaran berikutnya', async () => {
  const kv = new Map(); const sent = [];
  const env = { CF_ACCOUNT_ID: 'a', CF_API_TOKEN: 't', D1_DATABASE_ID: 'db', ALERT_WEBHOOK_URL: 'https://ntfy.example/x', WATCH: { get: async k => kv.get(k), put: async (k, v) => kv.set(k, v) } };
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    url = String(url);
    if (url.includes('/graphql')) return { ok: true, json: async () => ({ data: { viewer: { accounts: [{ d1: [{ sum: { rowsRead: 10, rowsWritten: 80_000 } }], w: [{ sum: { requests: 1000 } }] }] } } }) };
    if (url.includes('/d1/database/')) return { ok: true, json: async () => ({ success: true, result: { file_size: 10 * 1048576 } }) };
    if (url.startsWith('https://ntfy.example')) { sent.push(init.body); return { status: 200 }; }
    throw new Error('url tak terduga ' + url);
  };
  try {
    const r1 = await runWatch(env, new Date('2026-11-14T05:00:00Z'));
    assert.equal(r1.usage.rowsWritten, 80_000); assert.equal(sent.length, 1); assert.match(sent[0], /80%/);
    await runWatch(env, new Date('2026-11-14T07:00:00Z'));
    assert.equal(sent.length, 1, 'tidak boleh mengirim ulang pada hari yang sama');
    await runWatch(env, new Date('2026-11-15T05:00:00Z'));
    assert.equal(sent.length, 2, 'hari baru, kirim lagi bila masih di atas ambang');
  } finally { globalThis.fetch = realFetch; }
});
test('runWatch: pengambilan data gagal diberitahukan sekali, bukan diam', async () => {
  const kv = new Map(); const sent = [];
  const env = { CF_ACCOUNT_ID: 'a', CF_API_TOKEN: 't', ALERT_WEBHOOK_URL: 'https://ntfy.example/x', WATCH: { get: async k => kv.get(k), put: async (k, v) => kv.set(k, v) } };
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => { url = String(url); if (url.includes('/graphql')) return { ok: false, status: 403, json: async () => ({ errors: [{ message: 'forbidden' }] }) }; if (url.includes('/tokens/verify')) return { ok: true, status: 200, json: async () => ({ success: true }) }; sent.push(init.body); return { status: 200 }; };
  try {
    await runWatch(env, new Date('2026-11-14T05:00:00Z')); await runWatch(env, new Date('2026-11-14T07:00:00Z'));
    assert.equal(sent.length, 1); assert.match(sent[0], /bermasalah/);
  } finally { globalThis.fetch = realFetch; }
});

const kvOf = () => { const m = new Map(); return { m, kv: { get: async k => m.get(k), put: async (k, v) => m.set(k, v) } }; };
const mockFetch = (fn) => { const real = globalThis.fetch; globalThis.fetch = fn; return () => { globalThis.fetch = real; }; };
const gqlOk = { ok: true, json: async () => ({ data: { viewer: { accounts: [{ d1: [{ sum: { rowsRead: 10, rowsWritten: 95_000 } }], w: [{ sum: { requests: 1000 } }] }] } } }) };
test('runWatch: pengiriman gagal TIDAK membakar kunci dedupe; putaran berikutnya mencoba lagi', async () => {
  const { m, kv } = kvOf(); let up = false; const bodies = [];
  const env = { CF_ACCOUNT_ID: 'a', CF_API_TOKEN: 't', ALERT_WEBHOOK_URL: 'https://ntfy.example/x', WATCH: kv };
  const undo = mockFetch(async (url, init) => { url = String(url); if (url.includes('/graphql')) return gqlOk; bodies.push(init.body); return up ? { status: 200 } : { status: 500 }; });
  try {
    await runWatch(env, new Date('2026-11-14T05:00:00Z'));
    assert.ok(![...m.keys()].some(k => k.startsWith('alert:')), 'kunci tidak boleh ditulis saat kirim gagal');
    up = true; bodies.length = 0;
    const r = await runWatch(env, new Date('2026-11-14T07:00:00Z'));
    assert.ok(r.sent.length >= 1); assert.ok(bodies.some(b => /95%/.test(b)));
    assert.ok([...m.keys()].some(k => k.startsWith('alert:')));
  } finally { undo(); }
});
test('runWatch tanpa KV tetap mengirim (berisik, bukan diam)', async () => {
  const bodies = [];
  const env = { CF_ACCOUNT_ID: 'a', CF_API_TOKEN: 't', ALERT_WEBHOOK_URL: 'https://ntfy.example/x' };
  const undo = mockFetch(async (url, init) => { url = String(url); if (url.includes('/graphql')) return gqlOk; bodies.push(init.body); return { status: 200 }; });
  try { await runWatch(env, new Date('2026-11-14T05:00:00Z')); assert.ok(bodies.some(b => /95%/.test(b))); } finally { undo(); }
});
test('notify tidak melempar dan melaporkan kanal gagal', async () => {
  const undo = mockFetch(async () => { throw new Error('jaringan putus'); });
  try { const r = await notify({ ALERT_WEBHOOK_URL: 'https://ntfy.example/x' }, 'tes'); assert.equal(r.length, 0); assert.match(r.failed[0], /jaringan putus/); } finally { undo(); }
  const r2 = await notify({}, 'tes'); assert.match(r2.failed[0], /tidak ada kanal/);
});
test('configProblems menyebut KV, token, dan kanal yang hilang', () => {
  const p = configProblems({}); assert.equal(p.length, 3);
  assert.equal(configProblems({ CF_API_TOKEN: 'x'.repeat(40), CF_ACCOUNT_ID: 'y', ALERT_WEBHOOK_URL: 'u', WATCH: {} }).length, 0);
  assert.ok(configProblems({ CF_API_TOKEN: 'x', CF_ACCOUNT_ID: 'y', ALERT_WEBHOOK_URL: 'u', WATCH: {} }).some(m => /terlalu pendek/.test(m)));
});
test('DRY_RUN tidak mengirim dan tidak menulis KV', async () => {
  const { m, kv } = kvOf(); let posts = 0;
  const env = { CF_ACCOUNT_ID: 'a', CF_API_TOKEN: 't', ALERT_WEBHOOK_URL: 'https://ntfy.example/x', WATCH: kv, DRY_RUN: true };
  const undo = mockFetch(async (url) => { url = String(url); if (url.includes('/graphql')) return gqlOk; posts++; return { status: 200 }; });
  try { const r = await runWatch(env, new Date('2026-11-14T05:00:00Z')); assert.equal(posts, 0); assert.equal(m.size, 0); assert.equal(r.alerts.find(a => a.metric === 'rowsWritten').level, 'kritis'); } finally { undo(); }
});
test('detak mingguan: Senin 00:00 UTC mengirim ringkasan "pengawas hidup"', async () => {
  const bodies = [];
  const env = { CF_ACCOUNT_ID: 'a', CF_API_TOKEN: 't', ALERT_WEBHOOK_URL: 'https://ntfy.example/x', WATCH: kvOf().kv };
  const undo = mockFetch(async (url, init) => { url = String(url); if (url.includes('/graphql')) return { ok: true, json: async () => ({ data: { viewer: { accounts: [{ d1: [], w: [{ sum: { requests: 5 } }] }] } } }) }; bodies.push(init.body); return { status: 200 }; });
  try { await runWatch(env, new Date('2026-11-16T00:00:00Z')); assert.ok(bodies.some(b => /pengawas hidup/.test(b))); bodies.length = 0; await runWatch(env, new Date('2026-11-17T00:00:00Z')); assert.ok(!bodies.some(b => /pengawas hidup/.test(b))); } finally { undo(); }
});

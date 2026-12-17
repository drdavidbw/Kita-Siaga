// Worker "kitasiaga": aset statis (PWA) + /api kecil + pengawas batas Cloudflare terjadwal.
// Fase 1: hanya /api/health dan /api/usage. D1, ruang live, dan konsol instruktur masuk di Fase 3.
import { runWatch, alertLimitHit, notify, configProblems } from './usage-watch.mjs';

const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const enc = new TextEncoder();
// banding berbasis hash SHA-256: panjang tetap, tidak membocorkan panjang token
const safeEq = async (a, b) => {
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  const A = new Uint8Array(x), B = new Uint8Array(y); let d = 0; for (let i = 0; i < 32; i++) d |= A[i] ^ B[i]; return d === 0;
};

// Video pelengkap di /v/<berkas>. Aset statis Cloudflare tidak melayani Range (206), padahal Safari/iPhone butuh Range untuk memutar video, jadi dilayani di sini.
export async function serveVideo(req, env) {
  const url = new URL(req.url);
  if (!/^\/v\/[a-z0-9-]+\.(mp4|jpg|vtt)$/.test(url.pathname)) return json({ error: 'tidak ditemukan' }, 404);
  if (req.method !== 'GET' && req.method !== 'HEAD') return json({ error: 'metode tidak diizinkan' }, 405);
  const type = url.pathname.endsWith('.mp4') ? 'video/mp4' : url.pathname.endsWith('.vtt') ? 'text/vtt; charset=utf-8' : 'image/jpeg';
  const res = await env.ASSETS.fetch(new Request(url.origin + url.pathname, { method: 'GET' }));
  if (!res.ok) return json({ error: 'tidak ditemukan' }, 404);
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  const base = { 'content-type': type, 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=86400' };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!m || (m[1] === '' && m[2] === '')) return new Response(req.method === 'HEAD' ? null : buf, { status: 200, headers: { ...base, 'content-length': String(size) } });
  let start = m[1] === '' ? Math.max(0, size - Number(m[2])) : Number(m[1]);
  let end = m[1] === '' || m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { ...base, 'content-range': `bytes */${size}` } });
  return new Response(req.method === 'HEAD' ? null : buf.slice(start, end + 1), { status: 206, headers: { ...base, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': String(end - start + 1) } });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname === '/api/health') { // tanpa nilai rahasia: hanya apakah tiap bagian pengawas terpasang
      let lastRun = null; try { lastRun = env.WATCH ? await env.WATCH.get('lastRun') : null; } catch {}
      return json({ ok: true, service: 'kitasiaga', watcher: { kv: !!env.WATCH, apiToken: !!(env.CF_API_TOKEN && env.CF_ACCOUNT_ID), channel: !!((env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) || env.ALERT_WEBHOOK_URL), adminToken: !!env.ADMIN_TOKEN, plan: env.CF_PLAN || 'free', lastRun, problems: configProblems(env) } });
    }
    if (url.pathname === '/api/usage') { // untuk admin: cek pemakaian sekarang, tanpa mengirim peringatan
      const tok = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
      if (!env.ADMIN_TOKEN || env.ADMIN_TOKEN.length < 32) return json({ error: 'ADMIN_TOKEN belum diatur atau kurang dari 32 karakter' }, 503);
      if (!(await safeEq(tok, env.ADMIN_TOKEN))) return json({ error: 'tidak berwenang' }, 401);
      const r = await runWatch({ ...env, DRY_RUN: true });
      return json({ plan: r.plan, usage: r.usage, alerts: r.alerts, problems: r.problems });
    }
    if (url.pathname.startsWith('/v/')) return serveVideo(req, env);
    if (url.pathname.startsWith('/api/')) {
      try { return json({ error: 'belum tersedia' }, 404); }
      catch (e) { if (await alertLimitHit(env, e)) return json({ error: 'batas layanan tercapai, coba lagi nanti', code: 'limit' }, 503); throw e; }
    }
    return env.ASSETS.fetch(req); // PWA; /k/<kartu> dilayani index.html lewat not_found_handling
  },
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(runWatch(env).catch(async e => {
      console.error('pengawas gagal:', e);
      await notify(env, 'Kita Siaga: pengawas batas Cloudflare berhenti dengan galat: ' + String((e && e.message) || e).slice(0, 300));
    }));
  },
};

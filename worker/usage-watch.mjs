// Pengawas batas Cloudflare (paket gratis). Berjalan terjadwal dan memberi peringatan DINI
// sebelum batas harian atau ukuran database tercapai, supaya Dave sempat naik ke Workers Paid.
// Cloudflare sendiri baru mengirim email setelah batas D1 harian tercapai; ini lapisan peringatan sebelum itu.
//
// Batas paket gratis (sumber: developers.cloudflare.com, dicek 14 Nov 2026):
//   Worker requests 100.000/hari (seluruh akun), D1 rows read 5 juta/hari, D1 rows written 100.000/hari,
//   D1 500 MB per database dan 5 GB per akun. Reset harian 00:00 UTC = 07:00 WIB.

export const LIMITS = {
  free: { requests: 100_000, rowsRead: 5_000_000, rowsWritten: 100_000, dbBytes: 500 * 1024 * 1024 },
  paid: { dbBytes: 10 * 1024 * 1024 * 1024, requests: 2_000_000 }, // 10 GB per database; harian tidak dibatasi Cloudflare. requests = ANGGARAN lunak harian (ubah lewat BUDGET_REQUESTS) agar lonjakan biaya terdengar
};
export const LEVELS = [{ at: 1.0, name: 'tercapai' }, { at: 0.9, name: 'kritis' }, { at: 0.7, name: 'waspada' }];
const LABEL = { requests: 'Permintaan Worker hari ini', rowsRead: 'Baris D1 dibaca hari ini', rowsWritten: 'Baris D1 ditulis hari ini', dbBytes: 'Ukuran database D1' };
const DAILY = new Set(['requests', 'rowsRead', 'rowsWritten']);

// Fungsi murni: dari angka pemakaian → daftar peringatan.
export function evaluate(usage, plan = 'free', budget) {
  const lim = { ...(LIMITS[plan] || LIMITS.free) };
  if (plan === 'paid' && budget > 0) lim.requests = budget;
  const out = [];
  for (const k of Object.keys(lim)) {
    const v = usage[k];
    if (v === undefined || v === null || Number.isNaN(v)) { out.push({ metric: k, unknown: true }); continue; }
    const ratio = v / lim[k];
    const lvl = LEVELS.find(l => ratio >= l.at);
    out.push({ metric: k, value: v, limit: lim[k], ratio, level: lvl ? lvl.name : null });
  }
  return out;
}

const fmt = (k, n) => k === 'dbBytes' ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n).toLocaleString('id-ID');

export function composeMessage(alerts, plan, now = new Date()) {
  const hot = alerts.filter(a => a.level);
  if (!hot.length) return null;
  const worst = hot.some(a => a.level === 'tercapai') ? 'BATAS TERCAPAI' : hot.some(a => a.level === 'kritis') ? 'KRITIS' : 'WASPADA';
  const lines = hot.map(a => `• ${LABEL[a.metric]}: ${fmt(a.metric, a.value)} dari ${fmt(a.metric, a.limit)} (${Math.round(a.ratio * 100)}%)`);
  const daily = hot.some(a => DAILY.has(a.metric));
  const size = hot.some(a => a.metric === 'dbBytes');
  const steps = ['Naikkan ke Workers Paid (sekitar USD 5/bulan, seluruh akun): dash.cloudflare.com → Workers & Pages → Plans. Batas dicabut biasanya dalam hitungan menit.'];
  if (daily) steps.push('Batas harian reset pukul 07:00 WIB (00:00 UTC). Sampai itu, permintaan ke D1 dan Worker dapat gagal. Aplikasi publik (file statis) tetap jalan.');
  if (size) steps.push('Ukuran database: ekspor ke R2 dan hapus data lama, atau naik ke Workers Paid (10 GB per database).');
  return `Kita Siaga: ${worst}\n${lines.join('\n')}\n\n${steps.join('\n')}\nDicek ${now.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

// Kunci KV agar peringatan tidak diulang tiap putaran: satu per metrik per tingkat per hari (UTC).
export function dedupeKey(a, now = new Date()) { return `alert:${now.toISOString().slice(0, 10)}:${a.metric}:${a.level}`; }

export function isD1LimitError(e) {
  const m = String(e && e.message || e);
  return /exceeded D1's free tier daily row (read|write) limit/i.test(m) || /Exceeded maximum DB size/i.test(m);
}

// ---------- pengambilan data (butuh token API dengan izin Account Analytics: Read)
// Token dari secret sering membawa spasi/kutip/baris baru bila ditempel; header yang cacat ditolak tepi Cloudflare dengan 400 kosong.
export const cleanToken = v => String(v == null ? '' : v).trim().replace(/^["']+|["']+$/g, '').replace(/^Bearer\s+/i, '').trim();
async function readBody(r) { return typeof r.text === 'function' ? await r.text() : JSON.stringify(await r.json()); }
async function gql(env, query, variables) {
  const r = await fetch('https://api.cloudflare.com/client/v4/graphql', { method: 'POST', headers: { authorization: 'Bearer ' + cleanToken(env.CF_API_TOKEN), 'content-type': 'application/json', 'user-agent': 'kitasiaga-watch' }, body: JSON.stringify({ query, variables }) });
  const txt = await readBody(r);
  let j; try { j = JSON.parse(txt); } catch { throw new Error(`GraphQL: HTTP ${r.status}, balasan bukan JSON: ${txt.slice(0, 160) || '(kosong)'}`); }
  if (!r.ok || j.errors?.length) throw new Error('GraphQL: ' + JSON.stringify(j.errors || r.status));
  const acc = j.data && j.data.viewer && j.data.viewer.accounts && j.data.viewer.accounts[0];
  if (!acc) throw new Error('GraphQL: akun tidak ditemukan; periksa CF_ACCOUNT_ID dan izin token (Account Analytics: Read)');
  return acc;
}
export async function fetchUsage(env, now = new Date()) {
  const day = now.toISOString().slice(0, 10), start = day + 'T00:00:00Z';
  const usage = {}, problems = [];
  const vars = { t: env.CF_ACCOUNT_ID, d: day, s: start, e: now.toISOString() };
  // Dua kueri terpisah: satu gagal tidak menyembunyikan yang lain, dan pesan galat menyebut mana yang gagal.
  try {
    const a = await gql(env, `query($t:string!,$s:Time!,$e:Time!){viewer{accounts(filter:{accountTag:$t}){
      w:workersInvocationsAdaptive(limit:10000,filter:{datetime_geq:$s,datetime_leq:$e}){sum{requests}}}}}`, vars);
    usage.requests = a.w.reduce((n, g) => n + (g.sum.requests || 0), 0);
  } catch (e) { problems.push('[workers] ' + String(e.message || e)); }
  try {
    const a = await gql(env, `query($t:string!,$d:Date!){viewer{accounts(filter:{accountTag:$t}){
      d1:d1AnalyticsAdaptiveGroups(limit:10000,filter:{date_geq:$d,date_leq:$d}){sum{rowsRead rowsWritten}}}}}`, vars);
    usage.rowsRead = a.d1.reduce((n, g) => n + (g.sum.rowsRead || 0), 0);
    usage.rowsWritten = a.d1.reduce((n, g) => n + (g.sum.rowsWritten || 0), 0);
  } catch (e) { problems.push('[d1] ' + String(e.message || e)); }
  if (problems.length && env.CF_API_TOKEN) {
    try { // diagnosis: apakah tokennya sendiri valid?
      const r = await fetch('https://api.cloudflare.com/client/v4/user/tokens/verify', { headers: { authorization: 'Bearer ' + cleanToken(env.CF_API_TOKEN), 'user-agent': 'kitasiaga-watch' } });
      const t = await readBody(r);
      const raw = String(env.CF_API_TOKEN || ''); problems.push(`[token] panjang ${raw.length} (setelah dibersihkan ${cleanToken(raw).length}); biasanya 40 atau 53+`);
      problems.push('[verifikasi token pengguna] HTTP ' + r.status + ' ' + t.slice(0, 120) + ' (token milik akun/cfat_ memang ditolak di sini; abaikan)');
      const id = String(env.CF_ACCOUNT_ID || '').trim();
      problems.push(`[CF_ACCOUNT_ID] panjang ${id.length}; harus 32 karakter heksadesimal${/^[0-9a-f]{32}$/i.test(id) ? ' (format benar)' : ' (FORMAT SALAH)'}`);
      const r2 = await fetch(`https://api.cloudflare.com/client/v4/accounts/${id}/tokens/verify`, { headers: { authorization: 'Bearer ' + cleanToken(env.CF_API_TOKEN), 'user-agent': 'kitasiaga-watch' } });
      problems.push('[verifikasi token akun] HTTP ' + r2.status + ' ' + (await readBody(r2)).slice(0, 160));
    } catch (e) { problems.push('[verifikasi token] ' + String(e.message || e)); }
  }
  if (env.D1_DATABASE_ID) {
    try {
      const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/d1/database/${env.D1_DATABASE_ID}`, { headers: { authorization: 'Bearer ' + cleanToken(env.CF_API_TOKEN) } });
      const txt = await readBody(r);
      let j; try { j = JSON.parse(txt); } catch { throw new Error(`D1 REST: HTTP ${r.status}, balasan bukan JSON: ${txt.slice(0, 160) || '(kosong)'}`); }
      if (!r.ok || !j.success) throw new Error('D1 REST: ' + JSON.stringify(j.errors || r.status));
      usage.dbBytes = j.result.file_size;
    } catch (e) { problems.push(String(e.message || e)); }
  }
  return { usage, problems };
}

const good = r => !!r && (r.ok === true || (r.status >= 200 && r.status < 300));
// Mengembalikan daftar kanal yang BERHASIL (array) dengan properti .failed untuk yang gagal; tidak pernah melempar.
export async function notify(env, text) {
  const sent = [], failed = [];
  const send = async (name, fn) => {
    try { const r = await fn(); (good(r) ? sent : failed).push(name + ':' + (r && r.status)); }
    catch (e) { failed.push(name + ':' + String((e && e.message) || e)); }
  };
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) await send('telegram', () => fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text }) }));
  if (env.ALERT_WEBHOOK_URL) await send('webhook', () => fetch(env.ALERT_WEBHOOK_URL, { method: 'POST', headers: { Title: 'Kita Siaga: batas Cloudflare', Priority: 'high' }, body: text })); // mis. https://ntfy.sh/<topik-rahasia>
  if (!env.TELEGRAM_BOT_TOKEN && !env.ALERT_WEBHOOK_URL) failed.push('tidak ada kanal peringatan');
  return Object.assign(sent, { failed });
}

// Masalah konfigurasi yang membuat pengawas buta atau bisu (tanpa nilai rahasia).
export function configProblems(env) {
  const p = [];
  if (!env.CF_API_TOKEN || !env.CF_ACCOUNT_ID) p.push('CF_API_TOKEN atau CF_ACCOUNT_ID belum diisi');
  if (env.CF_API_TOKEN && cleanToken(env.CF_API_TOKEN).length < 30) p.push('CF_API_TOKEN terlalu pendek (' + cleanToken(env.CF_API_TOKEN).length + ' karakter): isi ulang dengan token yang utuh');
  if (!((env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) || env.ALERT_WEBHOOK_URL)) p.push('belum ada kanal peringatan (Telegram atau ALERT_WEBHOOK_URL)');
  if (!env.WATCH) p.push('KV WATCH belum terpasang: peringatan akan terulang tiap 2 jam');
  return p;
}

// Dipanggil terjadwal. env.DRY_RUN: hanya hitung dan kembalikan (untuk /api/usage), tanpa kirim atau tulis KV.
export async function runWatch(env, now = new Date()) {
  const plan = env.CF_PLAN === 'paid' ? 'paid' : 'free';
  const { usage, problems } = await fetchUsage(env, now);
  const alerts = evaluate(usage, plan, Number(env.BUDGET_REQUESTS) || undefined);
  const cfgProblems = configProblems(env);
  if (env.DRY_RUN) return { plan, usage, alerts, sent: [], problems: [...problems, ...cfgProblems] };
  const day = now.toISOString().slice(0, 10);
  const cand = [];
  for (const a of alerts.filter(x => x.level)) {
    const key = dedupeKey(a, now);
    if (env.WATCH && await env.WATCH.get(key)) continue;
    cand.push({ a, key });
  }
  const msg = composeMessage(cand.map(c => c.a), plan, now);
  let sent = [];
  if (msg) {
    const r = await notify(env, msg);
    sent = [...r];
    // kunci dedupe ditulis HANYA setelah ada kanal yang benar-benar menerima; kalau gagal, putaran berikutnya mencoba lagi
    if (sent.length && env.WATCH) for (const c of cand) await env.WATCH.put(c.key, '1', { expirationTtl: 60 * 60 * 30 });
    if (!sent.length) problems.push('peringatan gagal terkirim: ' + r.failed.join(', '));
  }
  // Pengambilan data atau pengiriman gagal: beri tahu sekali per hari bila ada KV, tiap putaran bila tidak (lebih berisik lebih baik daripada diam).
  if (problems.length) {
    const k = 'blind:' + day;
    if (!env.WATCH || !(await env.WATCH.get(k))) {
      const r = await notify(env, 'Kita Siaga: pengawas batas Cloudflare bermasalah.\n' + problems.join('\n'));
      if (r.length) { sent.push(...r); if (env.WATCH) await env.WATCH.put(k, '1', { expirationTtl: 60 * 60 * 30 }); }
      else console.error('pengawas buta dan tidak ada kanal yang bisa dipakai:', problems.join(' | '), r.failed.join(', '));
    }
  }
  // Detak hidup: Senin pagi UTC (cron pukul 00:00) kirim ringkasan; bila pesan ini berhenti datang, pengawasnya mati.
  if (now.getUTCDay() === 1 && now.getUTCHours() < 2) {
    const u = ['requests', 'rowsRead', 'rowsWritten', 'dbBytes'].filter(k => usage[k] !== undefined).map(k => `${LABEL[k]}: ${fmt(k, usage[k])}`).join('; ') || 'pemakaian belum terbaca';
    sent.push(...await notify(env, 'Kita Siaga: pengawas hidup (ringkasan mingguan). ' + u));
  }
  if (env.WATCH) { try { await env.WATCH.put('lastRun', now.toISOString(), { expirationTtl: 60 * 60 * 24 * 7 }); } catch {} }
  return { plan, usage, alerts, sent, problems };
}

export async function alertLimitHit(env, e) {
  if (!isD1LimitError(e)) return false;
  const k = 'hit:' + new Date().toISOString().slice(0, 13);
  if (env.WATCH && await env.WATCH.get(k)) return true;
  if (env.WATCH) await env.WATCH.put(k, '1', { expirationTtl: 3600 * 2 });
  await notify(env, 'Kita Siaga: D1 menolak permintaan karena batas paket gratis.\nNaikkan ke Workers Paid: dash.cloudflare.com → Workers & Pages → Plans. Batas harian reset 07:00 WIB.');
  return true;
}

// Kita Siaga build: validasi konten, bundel ke dist/.
// node build.mjs            → build pengembangan (kartu draf tampil dengan label DRAF)
// node build.mjs --release  → gagal bila ada kartu tanpa pengesahan atau sitasi TBD
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { sources } from './content-src/sources.mjs';
import { cards as awam } from './content-src/cards-awam.mjs';
import { cards as shared } from './content-src/cards-shared.mjs';
import { cards as anak } from './content-src/cards-anak.mjs';
import { lessonOrder } from './content-src/order.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const RELEASE = process.argv.includes('--release');
const errors = [], warns = [];
const err = (id, m) => errors.push(`${id}: ${m}`);
const warn = (id, m) => warns.push(`${id}: ${m}`);

const srcIds = new Set();
for (const s of sources) {
  if (!s.id || !s.title || !s.publisher || s.year === undefined || !s.rank) err(`sumber ${s.id}`, 'id/title/publisher/year/rank wajib');
  if (srcIds.has(s.id)) err(`sumber ${s.id}`, 'id ganda'); srcIds.add(s.id);
}
const cards = [...awam, ...shared, ...anak];
for (const c of cards) c.tracks = Array.isArray(c.tracks) ? c.tracks : [c.track];
const ids = new Set();
const linkChecks = [];
for (const c of cards) {
  if (ids.has(c.id)) err(c.id, 'id ganda'); ids.add(c.id);
  for (const f of ['id', 'title', 'track', 'version', 'status', 'reviewed', 'sources', 'ingat', 'intro']) if (c[f] === undefined) err(c.id, `field '${f}' wajib`);
  if (!['draf', 'ditinjau', 'terbit'].includes(c.status)) err(c.id, `status tidak valid: ${c.status}`);
  if (!c.steps?.length && !c.table && !c.checklist) err(c.id, 'wajib punya steps, table, atau checklist');
  if (!Array.isArray(c.sources) || !c.sources.length) err(c.id, 'minimal 1 sumber');
  let tbd = 0;
  for (const s of c.sources || []) {
    if (!srcIds.has(s.ref)) err(c.id, `sumber tidak dikenal: ${s.ref}`);
    if (!s.loc) err(c.id, `sumber ${s.ref} tanpa lokasi (halaman/bab)`);
    if (String(s.loc).startsWith('TBD:')) { tbd++; (RELEASE ? err : warn)(c.id, `sitasi belum tingkat halaman: ${s.ref} (${s.loc})`); }
  }
  c._tbd = tbd;
  if (c.video) { // video pelengkap: berkas ada, kecil, terkait versi kartu
    const v = c.video, f = path.join(ROOT, 'media', v.file || '');
    if (!v.id || !v.file || !v.poster || !v.cardVersion || !v.nathan?.file) err(c.id, 'video: id, file, poster, cardVersion, nathan wajib');
    else if (v.captions && !fs.existsSync(path.join(ROOT, 'media', v.captions))) err(c.id, `video: takarir media/${v.captions} tidak ada`);
    else if (!fs.existsSync(f) || !fs.existsSync(path.join(ROOT, 'media', v.poster))) err(c.id, `video: berkas media/${v.file} atau poster tidak ada`);
    else {
      v.bytes = fs.statSync(f).size;
      if (v.bytes > 20 * 1024 * 1024) err(c.id, 'video melebihi 20 MB (batas aset statis 25 MiB)');
      if (!fs.existsSync(path.join(ROOT, v.nathan.file))) err(c.id, `video: berkas tinjauan Nathan tidak ada (${v.nathan.file})`);
      v.stale = v.cardVersion !== c.version;
      if (v.stale) (RELEASE ? err : warn)(c.id, `video usang: dibuat untuk kartu v${v.cardVersion}, kartu kini v${c.version}`);
      // hold: video sudah siap tetapi menunggu keputusan dokter; dikeluarkan dari aplikasi. approved: wajib untuk rilis.
      if (v.hold) { warn(c.id, `video DITAHAN (tidak dipasang): ${v.hold}`); c.video = undefined; }
      else if (!v.approved?.by) (RELEASE ? err : warn)(c.id, 'video belum disahkan (approved)');
    }
  }
  const text = JSON.stringify(c);
  for (const m of text.matchAll(/\[(\d+)\]/g)) if (+m[1] < 1 || +m[1] > (c.sources || []).length) err(c.id, `sitasi [${m[1]}] tidak ada di daftar sumber`);
  if (c.status === 'terbit' && !c.signoff) err(c.id, 'status terbit tanpa signoff');
  if (c.signoff && !(c.signoff.by && /^\d{4}-\d{2}-\d{2}$/.test(c.signoff.date || ''))) err(c.id, 'signoff harus berisi by dan date YYYY-MM-DD');
  if (RELEASE && !c.signoff) err(c.id, 'belum disahkan dr. David (signoff kosong)');
  if (RELEASE && !c.nathan) err(c.id, 'belum ditinjau Nathan (field nathan kosong, aturan 18)');
  if (RELEASE && (c.legal || c.legalReview) && c.legalReview !== 'cleared') err(c.id, 'kata-kata hukum belum diperiksa hukum RS (legalReview: pending)');
  // pagar isi: kesalahan yang pernah ditemukan di materi lama
  if (/(raba|cek|periksa)\s+(denyut\s+)?nadi/i.test((c.steps || []).map(s => s.t + ' ' + s.d).join(' '))) err(c.id, 'awam tidak diajarkan cek nadi');
  if (/pijat jantung/i.test(text)) warn(c.id, "pakai istilah 'tekan dada' / RJP, bukan 'pijat jantung'");
  for (const m of text.matchAll(/\bKartu (\d+)\b/g)) linkChecks.push([c.id, +m[1]]);
}
// uji graf alur 'roboh': tiap keadaan harus punya jalan keluar, tiap tujuan harus ada
{
  const src = fs.readFileSync(path.join(ROOT, 'src', 'app.js'), 'utf8');
  const m = src.match(/const FLOW = (\{[\s\S]*?\n\});/);
  if (!m) err('app.js', 'FLOW tidak ditemukan');
  else {
    const FLOW = new Function('return ' + m[1])();
    for (const [k, f] of Object.entries(FLOW)) {
      const tg = [f.yes, f.no, f.skip, ...(f.opts || [])].filter(Boolean).map(x => x[1]);
      if (!(tg.length || f.go || f.link)) err('flow:' + k, 'jalan buntu: tanpa tombol lanjut');
      for (const t of tg) if (!FLOW[t]) err('flow:' + k, 'tujuan tidak ada: ' + t);
      if (f.link && /^#\/roboh\//.test(f.link[1]) && !FLOW[f.link[1].split('/').pop()]) err('flow:' + k, 'tautan tidak ada');
    }
  }
}
const nos = new Set(cards.map(c => Math.floor(c.no)));
for (const [from, n] of linkChecks) if (!nos.has(n)) err(from, `rujukan 'Kartu ${n}' tidak ada`);
// urutan Belajar: setiap kartu Awam/Remaja (bukan 'siapkan') tepat satu kali; posisi 1, 2, 3, 5, 7 terkunci oleh rujukan 'Kartu N'
{
  const seen = new Map(), byId = new Map(cards.map(c => [c.id, c]));
  for (const g of lessonOrder) for (const id of g.ids) {
    if (!byId.has(id)) err('order:' + id, 'id tidak ada'); else if (seen.has(id)) err('order:' + id, 'muncul dua kali'); seen.set(id, g.group);
  }
  for (const c of cards) if (c.kind !== 'siapkan' && (c.tracks.includes('awam') || c.tracks.includes('remaja')) && !seen.has(c.id)) err(c.id, 'belum masuk content-src/order.mjs');
  const pin = { 1: 'aman-panggil-119', 2: 'rjp-aed-dewasa', 3: 'rjp-anak-bayi', 5: 'perdarahan', 7: 'evakuasi-transportasi' };
  const flat = lessonOrder.flatMap(g => g.ids);
  for (const [n, id] of Object.entries(pin)) if (flat[n - 1] !== id) err('order', `posisi ${n} harus ${id} (rujukan 'Kartu ${n}' di isi kartu)`);
}
for (const c of cards) delete c._tbd;

if (warns.length) console.log(`Peringatan (${warns.length}):\n  ` + warns.join('\n  '));
if (errors.length) { console.error(`\nBUILD GAGAL (${errors.length} galat):\n  ` + errors.join('\n  ')); process.exit(1); }

const DIST = path.join(ROOT, 'dist');
try { fs.rmSync(DIST, { recursive: true, force: true }); } catch { /* ruang kerja tanpa hak hapus: berkas lama ditimpa */ }
fs.mkdirSync(DIST, { recursive: true });
const builtAt = new Date().toISOString();
const SRC = path.join(ROOT, 'src');
function staticFiles(dir, relative = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(relative, entry.name);
    return entry.isDirectory() ? staticFiles(path.join(dir, entry.name), file) : [file];
  });
}
const sourceFiles = staticFiles(SRC).sort();
const hash = crypto.createHash('sha1').update(JSON.stringify({ sources, cards }));
for (const f of sourceFiles) hash.update(f).update(fs.readFileSync(path.join(SRC, f)));
const version = hash.digest('hex').slice(0, 10);
const contentStr = JSON.stringify({ format: 1, builtAt, version, release: RELEASE, sources, cards, order: lessonOrder });
fs.writeFileSync(path.join(DIST, 'content.json'), contentStr);
for (const f of sourceFiles) {
  if (f === 'sw.js') continue;
  const target = path.join(DIST, f);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(path.join(SRC, f), target);
}
fs.writeFileSync(path.join(DIST, 'app.js'), fs.readFileSync(path.join(DIST, 'app.js'), 'utf8').replace('__VERSION__', version));
// video: disalin ke dist/v/ dan TIDAK masuk daftar precache (service worker) maupun hitungan bundel
const vids = [...new Set(cards.filter(c => c.video && !c.video.stale).flatMap(c => [c.video.file, c.video.poster, c.video.captions].filter(Boolean)))];
if (vids.length) fs.mkdirSync(path.join(DIST, 'v'), { recursive: true });
for (const f of vids) fs.copyFileSync(path.join(ROOT, 'media', f), path.join(DIST, 'v', f));
const files = ['./content.json', ...sourceFiles.filter(f => f !== 'sw.js').map(f => './' + f)];
fs.writeFileSync(path.join(DIST, 'sw.js'), fs.readFileSync(path.join(ROOT, 'src/sw.js'), 'utf8').replace('__VERSION__', version).replace('__FILES__', JSON.stringify(['./', ...files])));
fs.writeFileSync(path.join(DIST, 'version.json'), JSON.stringify({ version, builtAt }));
const bytes = [...files, './sw.js'].reduce((n, f) => n + fs.statSync(path.join(DIST, f)).size, 0);
console.log(`OK versi ${version}${RELEASE ? ' (RILIS)' : ' (pengembangan)'}: ${cards.length} kartu, ${sources.length} sumber, bundel ${(bytes / 1024).toFixed(1)} KB`);
if (bytes > 1024 * 1024) { console.error('BUILD GAGAL: bundel melebihi 1 MB (syarat muat awal)'); process.exit(1); }

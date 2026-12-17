// Kita Siaga — PWA tanpa framework. Mode darurat tidak menunggu jaringan, login, atau pop-up.
const $ = s => document.querySelector(s);
const app = $('#app');
let DB = null;
const store = {
  get(k, d) { try { const v = localStorage.getItem('ks:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ks:' + k, JSON.stringify(v)); } catch {} },
};
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') e.className = v;
    else if (k === 'checked' || k === 'hidden') e[k] = !!v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
// "[1]" di dalam teks → superskrip
function rich(t) {
  const out = []; let last = 0;
  for (const m of String(t).matchAll(/\[(\d+)\]/g)) { out.push(t.slice(last, m.index)); out.push(h('sup', {}, m[1])); last = m.index + m[0].length; }
  out.push(t.slice(last)); return out;
}
const cardById = id => DB.cards.find(c => c.id === id);
const srcById = id => DB.sources.find(s => s.id === id);

function screen(...kids) { app.replaceChildren(...kids.flat(2).filter(Boolean)); window.scrollTo(0, 0); }
function setTab(t) { document.querySelectorAll('.tabs a').forEach(a => { if (a.dataset.tab === t) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
const splitLead = x => { const [a, ...b] = x.split(': '); return b.length ? [h('b', {}, a), b.join(': ')] : x; };

// ---------- Darurat
// Tombol pasang aplikasi: Android/Chrome memakai prompt bawaan; iPhone dan peramban lain diberi petunjuk. Tidak tampil bila sudah terpasang.
let installEv = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; if (DB && ['', '#', '#/', '#/siapkan'].includes(location.hash)) route(); });
window.addEventListener('appinstalled', () => { installEv = null; store.set('terpasang', true); if (DB) route(); });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function installBox() {
  if (standalone() || store.get('terpasang', false)) return null;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const kids = [h('h3', {}, 'Pasang di ponsel'), h('p', { class: 'meta' }, 'Buka dari layar utama, tetap jalan tanpa internet.')];
  if (installEv) kids.push(h('button', { class: 'btn primary', type: 'button', onclick: async () => { const e = installEv; installEv = null; try { await e.prompt(); await e.userChoice; } catch {} route(); } }, 'Pasang aplikasi Kita Siaga'));
  else kids.push(h('p', {}, ios ? 'Di Safari: ketuk tombol Bagikan, lalu “Tambahkan ke Layar Utama”.' : 'Di Chrome: buka menu ⋮, lalu “Instal aplikasi” atau “Tambahkan ke layar utama”.'));
  return h('div', { class: 'box install' }, kids);
}
function darurat() {
  setTab('darurat');
  const tiles = DB.cards.filter(c => c.tile && c.id !== 'rjp-aed-dewasa').sort((a, b) => a.no - b.no);
  screen(
    h('h1', {}, 'Ada keadaan darurat?'),
    h('div', { class: 'stack' },
      h('a', { class: 'btn primary big', href: '#/roboh' }, 'Roboh, tidak sadar'),
      h('a', { class: 'btn big', href: '#/119' }, 'Cara bicara dengan 119'),
      h('a', { class: 'btn big', href: '#/roboh/usia' }, 'Pemandu tekan dada (RJP)')),
    h('h2', {}, 'Kejadian lain'),
    h('div', { class: 'grid' }, tiles.map(c => h('a', { class: 'tile', href: '#/k/' + c.id }, c.tile))),
    h('p', { class: 'meta' }, 'Pertolongan pertama, bukan pengobatan. Lakukan hanya yang sudah Anda latih.'),
    DB.release ? null : h('p', {}, h('span', { class: 'draft' }, 'DRAF'), ' Isi belum disahkan dr. David.'),
    installBox(),
  );
}

// ---------- alur "roboh"
const FLOW = {
  start: { q: 'Aman? Lihat sekeliling: lalu lintas, api, listrik, air.', yes: ['Aman, lanjut', 'respons'], no: ['Belum aman', 'a3'] },
  a3: { q: 'Jangan ikut jadi korban. Jangan masuk ke tempat berbahaya. Telepon 119 dari jarak aman dan jauhkan bahaya bila bisa. Pindahkan korban hanya bila tempatnya berbahaya. Sudah aman?', yes: ['Sudah aman', 'respons'], call: true, link: ['Lihat langkah 3A', '#/k/aman-panggil-119'] },
  respons: { q: 'Tepuk kedua bahu dan panggil keras: “Pak! Bangun!” Apakah korban merespons?', yes: ['Ya, merespons', 'sadar'], no: ['Tidak merespons', 'telp'] },
  sadar: { q: 'Tanyakan keluhannya dan temani. Telepon 119 bila: sesak, nyeri dada, lemah satu sisi tubuh atau bicara pelo, perdarahan hebat, kejang, atau makin mengantuk dan bingung. Bila ia berhenti merespons, mulai lagi dari awal. Untuk kejadian tertentu, pilih di layar Darurat.', call: true, link: ['Mulai lagi dari awal', '#/roboh'] },
  telp: { q: 'Telepon 119 dengan pengeras suara. Tunjuk orang lain: “Cari AED!” Sudah?', yes: ['119 sudah dihubungi', 'napas'], no: ['Tidak ada telepon atau sinyal', 'notelp'], link: ['Cara bicara dengan 119', '#/119'], call: true, note: 'Sambil menunggu telepon tersambung, Anda bisa langsung memeriksa napas.', skip: ['Periksa napas sekarang', 'napas'] },
  notelp: { q: 'Dewasa: bila ada orang di sekitar, minta mereka mencari bantuan dan AED sementara Anda memeriksa napas dan mulai RJP; bila benar-benar terpencil, cari AED, lalu segera kembali dan lakukan RJP. Anak, bayi, atau korban tenggelam: periksa napas dan lakukan RJP sekitar 1 menit dulu, baru cari bantuan bila masih sendirian.', yes: ['Lanjut periksa napas', 'napas'], note: 'Untuk dewasa ini aturan internal Kita Siaga (disahkan dr. David Ong), bukan kutipan pedoman. Untuk anak dan bayi mengikuti ERC 2025 (Paediatric Life Support).' },
  napas: { q: 'Lihat dada dan wajah, paling lama 10 detik. Bernapas normal?', yes: ['Ya, bernapas normal', 'trauma'], no: ['Tidak, atau megap-megap', 'usia'], note: 'Napas megap-megap bukan napas normal.' },
  trauma: { q: 'Ada kecelakaan, jatuh, atau curiga cedera leher?', yes: ['Ya', 'jangan'], no: ['Tidak', 'pulih'] },
  jangan: { q: 'Jangan dipindahkan. Jaga kepala, leher, dan badan tetap segaris, tetap di samping korban, dan awasi napasnya terus. Telepon 119. Napas berhenti atau megap-megap? Mulai tekan dada.', opts: [['Napas berhenti atau megap-megap', 'usia']], link: ['Lihat memindahkan korban', '#/k/evakuasi-transportasi'] },
  pulih: { q: 'Miringkan korban ke posisi pemulihan dan awasi napasnya terus. Napas berhenti? Telentangkan dan mulai tekan dada.', opts: [['Napas berhenti atau megap-megap', 'usia']], link: ['Lihat posisi pemulihan', '#/k/posisi-pemulihan'] },
  usia: { q: 'Siapa korbannya?', call: true, opts: [['Dewasa', 'rjp'], ['Anak (1 tahun sampai pubertas)', 'rjpanak'], ['Bayi (di bawah 1 tahun)', 'rjpbayi'], ['Korban tenggelam', 'air']] },
  air: { q: 'Tenggelam: raih atau lempar, jangan terjun. Di darat, korban tidak bernapas normal: bila terlatih, mulai dengan 2 napas bantuan lalu RJP 30:2. Tidak terlatih atau tidak mau memberi napas: tekan dada saja sampai bantuan datang. Siapa korbannya?', opts: [['Dewasa', 'rjp'], ['Anak', 'rjpanak'], ['Bayi', 'rjpbayi']], link: ['Kartu tenggelam', '#/k/tenggelam'] },
  rjp: { q: 'Mulai tekan dada sekarang.', go: '#/coach/dewasa', link: ['Lihat langkah RJP dan AED', '#/k/rjp-aed-dewasa'] },
  rjpanak: { q: 'Mulai tekan dada sekarang, sekitar 5 cm.', go: '#/coach/anak', link: ['Lihat RJP anak dan bayi', '#/k/rjp-anak-bayi'] },
  rjpbayi: { q: 'Mulai tekan dada sekarang, sekitar 4 cm.', go: '#/coach/bayi', link: ['Lihat RJP anak dan bayi', '#/k/rjp-anak-bayi'] },
};
function roboh(step = 'start') {
  setTab('darurat');
  const f = FLOW[step];
  const bt = [];
  if (f.call) bt.push(h('a', { class: 'btn emergency big', href: 'tel:119' }, 'Telepon 119'));
  if (f.go) bt.push(h('a', { class: 'btn primary big', href: f.go }, 'Mulai pemandu tekan dada'));
  if (f.yes) bt.push(h('a', { class: 'btn primary big', href: '#/roboh/' + f.yes[1] }, f.yes[0]));
  if (f.skip) bt.push(h('a', { class: 'btn primary big', href: '#/roboh/' + f.skip[1] }, f.skip[0]));
  (f.opts || []).forEach(o => bt.push(h('a', { class: 'btn big', href: '#/roboh/' + o[1] }, o[0])));
  if (f.no) bt.push(h('a', { class: 'btn primary big', href: '#/roboh/' + f.no[1] }, f.no[0]));
  if (f.link) bt.push(h('a', { class: 'btn', href: f.link[1] }, f.link[0]));
  screen(h('p', { class: 'meta' }, 'Roboh, tidak sadar'), h('p', { class: 'q' }, f.q), f.note ? h('div', { class: 'box waspada' }, h('strong', {}, 'Waspada: '), f.note) : null, h('div', { class: 'stack' }, bt), h('p', {}, h('a', { href: '#/' }, 'Kembali ke Darurat')));
}

// ---------- pemandu RJP: 110 per menit, hitung 30, ganti penolong tiap 2 menit
let coach = null;
function stopCoach() {
  if (!coach) return;
  coach.on = false; clearTimeout(coach.t);
  if (coach.vis) document.removeEventListener('visibilitychange', coach.vis);
  try { coach.ctx && coach.ctx.close(); } catch {}
  try { coach.lock && coach.lock.release(); } catch {}
  coach = null;
}
function coachScreen(depth = 'dewasa') {
  setTab('darurat');
  const DEP = { dewasa: 'Dewasa: tekan 5–6 cm.', anak: 'Anak: tekan sekitar 5 cm (sepertiga tebal dada), satu atau dua tangan.', bayi: 'Bayi: tekan sekitar 4 cm (sepertiga tebal dada), dua ibu jari melingkari dada atau satu tangan.' }[depth] || 'Dewasa: tekan 5–6 cm.';
  const BPM = 110, MS = 60000 / BPM;
  const num = h('span', { class: 'n' }, '–'), lab = h('span', {}, 'Siap');
  const pulse = h('div', { class: 'pulse' }, num, lab);
  const swap = h('div', { class: 'swap', hidden: true, role: 'alert' }, '↔ Bila ada orang lain, ganti penolong sekarang');
  const clock = h('p', { class: 'meta timer', style: 'text-align:center' }, '0:00');
  const btn = h('button', { class: 'btn primary big' }, 'Mulai');
  const snd = h('button', { class: 'btn' }, '');
  let sound = store.get('sound', true);
  const paintSnd = () => { snd.textContent = 'Suara: ' + (sound ? 'hidup' : 'mati (getar saja)'); };
  paintSnd();
  snd.onclick = () => { sound = !sound; store.set('sound', sound); paintSnd(); };
  const st = { on: false, n: 0, t0: 0, next: 0, swaps: 0, cycle: 30 };
  // Anak/bayi dengan dua penolong: 15:2. Dewasa selalu 30:2.
  const two = depth !== 'dewasa';
  const modeBtn = two ? h('button', { class: 'btn', type: 'button' }, '') : null;
  const paintMode = () => { if (modeBtn) { modeBtn.textContent = st.cycle === 15 ? 'Dua penolong: hitung 15 lalu 2 napas (ketuk untuk 1 penolong)' : 'Satu penolong: hitung 30 lalu 2 napas (ketuk bila ada 2 penolong)'; } };
  if (modeBtn) modeBtn.onclick = () => { st.cycle = st.cycle === 15 ? 30 : 15; st.n = 0; paintMode(); };
  paintMode();
  function beep() {
    if (sound && st.ctx) {
      const o = st.ctx.createOscillator(), g = st.ctx.createGain();
      o.frequency.value = 880; g.gain.value = 0.25; o.connect(g); g.connect(st.ctx.destination);
      o.start(); o.stop(st.ctx.currentTime + 0.05);
    }
    if (navigator.vibrate) navigator.vibrate(35);
  }
  function tick() {
    if (!st.on) return;
    st.n = st.n % st.cycle + 1; num.textContent = st.n; lab.textContent = st.n === st.cycle ? (st.cycle === 15 ? 'napas 2× (penolong kedua)' : 'napas 2× bila terlatih') : 'tekan';
    pulse.classList.add('beat'); setTimeout(() => pulse.classList.remove('beat'), 90); beep();
    const el = Math.floor((performance.now() - st.t0) / 1000);
    clock.textContent = Math.floor(el / 60) + ':' + String(el % 60).padStart(2, '0');
    const due = Math.floor(el / 120);
    if (due > st.swaps) {
      st.swaps = due; swap.textContent = st.cycle === 15 ? '↔ Tukar peran sekarang: yang menekan berganti, jeda sesingkat mungkin' : '↔ Bila ada orang lain, ganti penolong sekarang'; swap.hidden = false;
      if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 200]);
      setTimeout(() => { swap.hidden = true; }, 10000);
    }
    st.next += MS; st.t = setTimeout(tick, Math.max(0, st.next - performance.now()));
  }
  btn.onclick = async () => {
    if (st.on) { st.on = false; clearTimeout(st.t); btn.textContent = 'Lanjut'; btn.className = 'btn primary big'; lab.textContent = 'jeda'; return; }
    if (!st.ctx) { try { st.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch {} }
    try { if (st.ctx && st.ctx.state === 'suspended') await st.ctx.resume(); } catch {}
    try { if ('wakeLock' in navigator && !st.lock) st.lock = await navigator.wakeLock.request('screen'); } catch {}
    st.on = true; if (!st.t0) st.t0 = performance.now();
    st.next = performance.now(); btn.textContent = 'Jeda'; btn.className = 'btn big'; tick();
  };
  coach = st;
  const vis = async () => {
    if (document.visibilityState !== 'visible' || !st.on) return;
    st.next = performance.now(); lab.textContent = 'tekan';
    try { if (st.ctx && st.ctx.state === 'suspended') await st.ctx.resume(); } catch {}
    try { if ('wakeLock' in navigator) st.lock = await navigator.wakeLock.request('screen'); } catch {}
    clearTimeout(st.t); tick();
  };
  document.addEventListener('visibilitychange', vis); st.vis = vis;
  screen(
    h('p', { class: 'meta' }, 'Pemandu tekan dada'),
    h('div', { class: 'box waspada' }, h('strong', {}, 'Waspada: '), 'Pemandu ini membantu menjaga irama 100–120 per menit. Ini bukan pengganti pelatihan. Telepon 119 dan minta AED.'),
    pulse, swap, clock,
    h('div', { class: 'stack' }, btn, h('a', { class: 'btn emergency', href: 'tel:119' }, 'Telepon 119'), h('a', { class: 'btn', href: '#/k/rjp-aed-dewasa' }, 'Langkah RJP dan AED'), snd, modeBtn),
    h('p', { class: 'meta' }, DEP + ' Letakkan korban di alas keras, biarkan dada mengembang penuh. Setiap hitungan 30 (15 bila dua penolong pada anak atau bayi), napas bantuan 2× hanya bila terlatih: tekan Jeda, beri napas, lalu Lanjut. Bila alat AED tiba, nyalakan dan ikuti suaranya.'),
    h('p', { class: 'meta' }, 'Telepon 119 dulu dengan pengeras suara, baru buka pemandu.'),
  );
}

// ---------- skrip 119
function telp119() {
  setTab('darurat');
  const c = cardById('aman-panggil-119');
  const alamat = store.get('alamat', '');
  screen(
    h('h1', {}, 'Bicara dengan 119'),
    h('a', { class: 'btn emergency big', href: 'tel:119' }, 'Telepon 119'),
    h('p', {}, 'Gratis, 24 jam, dari ponsel maupun telepon rumah. Nyalakan pengeras suara.'),
    h('ol', { class: 'steps' }, c.call119.map(x => h('li', {}, splitLead(x)))),
    alamat ? h('div', { class: 'box ingat' }, h('h3', {}, 'Alamat tersimpan di perangkat ini'), alamat) : h('p', { class: 'meta' }, 'Simpan alamat rumah dan patokan di menu Siapkan agar tidak perlu mengingat saat panik.'),
    h('p', {}, h('a', { href: '#/' }, 'Kembali ke Darurat')),
  );
}

// ---------- Belajar
const TRACKS = [['awam', 'Awam', 'Buku Pegangan Masyarakat Awam'], ['remaja', 'Remaja', 'Buku Pegangan Remaja dan Pemuda (SMP, SMA, pramuka, PMR, karang taruna)'], ['anak', 'Anak SD', 'Buku Kegiatan Penolong Cilik, kelas 4–6. Untuk orang tua dan guru: dampingi anak saat berlatih; latihan tekan dada hanya pada boneka latih.']];
function belajar(t) {
  setTab('belajar');
  const tr = TRACKS.find(x => x[0] === t) || TRACKS[0];
  const mine = c => c.kind !== 'siapkan' && c.tracks.includes(tr[0]);
  const lbl = (c, n) => (c.status !== 'terbit' ? '(draf) ' : '') + (n ? n + '. ' : '') + c.title;
  const hasVid = c => c.video && !c.video.stale;
  const link = (c, n) => h('a', { class: 'btn', style: 'justify-content:flex-start', href: '#/k/' + c.id }, lbl(c, n), hasVid(c) ? h('span', { class: 'meta', style: 'margin-left:auto;padding-left:8px;white-space:nowrap' }, '▶ Video') : null);
  let list;
  if (tr[0] === 'anak') list = DB.cards.filter(mine).sort((a, b) => a.no - b.no).map(c => link(c, Number.isInteger(c.no) && c.no < 100 ? c.no : 0));
  else {
    let n = 0; list = [];
    for (const g of DB.order) {
      const cs = g.ids.map(cardById).filter(c => c && mine(c));
      if (cs.length) list.push(h('h2', {}, g.group), h('div', { class: 'stack' }, cs.map(c => link(c, ++n))));
    }
  }
  screen(
    h('h1', {}, 'Belajar'),
    h('div', { class: 'seg' }, TRACKS.map(x => h('a', { class: 'btn', 'aria-current': x[0] === tr[0] ? 'page' : null, href: '#/belajar/' + x[0] }, x[1]))),
    h('p', {}, tr[2] + '. Kartu langkah demi langkah dari pelatihan KITA SIAGA.'),
    h('div', { class: 'box waspada' }, h('h3', {}, 'Waspada'), 'Batas peran penolong. Ini pertolongan pertama, bukan pengobatan. Lakukan hanya yang sudah dilatih. Jangan memberi obat kecuali atas arahan petugas 119 atau dokter. Serahkan korban kepada tenaga kesehatan secepatnya.'),
    ...(DB.cards.some(c => mine(c) && hasVid(c)) ? [h('p', {}, h('a', { class: 'btn', href: '#/video/' + tr[0] }, `▶ Semua video (${DB.cards.filter(c => mine(c) && hasVid(c)).length})`))] : []),
    ...(tr[0] === 'anak' ? [h('div', { class: 'stack' }, list)] : list),
    h('p', {}, h('a', { href: '#/tentang' }, 'Tentang, sumber, dan riwayat perubahan')),
  );
}
function semuaVideo(t) {
  setTab('belajar');
  const tr = TRACKS.find(x => x[0] === t) || TRACKS[0];
  const ok = c => c.kind !== 'siapkan' && c.tracks.includes(tr[0]) && c.video && !c.video.stale;
  let cs;
  if (tr[0] === 'anak') cs = DB.cards.filter(ok).sort((a, b) => a.no - b.no);
  else cs = DB.order.flatMap(g => g.ids.map(cardById)).filter(c => c && ok(c));
  const min = c => Math.max(1, Math.round(c.video.seconds / 60));
  screen(
    h('h1', {}, 'Semua video'),
    h('div', { class: 'seg' }, TRACKS.map(x => h('a', { class: 'btn', 'aria-current': x[0] === tr[0] ? 'page' : null, href: '#/video/' + x[0] }, x[1]))),
    h('p', {}, 'Video pelengkap kartu. Setiap video dibuka di kartunya; kartu tetap sumber utama. Video butuh internet, kartu tidak.'),
    cs.length ? h('div', { class: 'stack' }, cs.map(c => h('a', { class: 'btn', style: 'justify-content:flex-start', href: '#/k/' + c.id }, c.title, h('span', { class: 'meta', style: 'margin-left:auto;padding-left:8px;white-space:nowrap' }, `▶ ${min(c)} mnt`)))) : h('p', {}, 'Belum ada video untuk jalur ini.'),
    h('p', {}, h('a', { href: '#/belajar/' + tr[0] }, 'Kembali ke Belajar')),
  );
}
const ul = items => h('ul', { class: 'plain' }, items.map(x => h('li', {}, rich(x))));
// Video pelengkap: tidak diunduh sebelum ditekan (preload none), tidak disimpan service worker, kartu tetap jalan tanpa video.
function videoBox(c) {
  const v = c.video; if (!v || v.stale) return null;
  const mnt = Math.round(v.seconds / 60), mb = (v.bytes / 1048576).toFixed(1);
  const note = h('p', { class: 'meta' }, `Suara buatan komputer. ${v.captions ? 'Takarir Indonesia bisa dinyalakan dengan tombol di bawah video.' : 'Takarir Indonesia sudah tampil di video.'} Kartu di atas tetap sumber utama.`);
  const stage = h('div', { class: 'vstage' });
  const play = () => {
    if (navigator.onLine === false) { stage.replaceChildren(h('p', { class: 'meta' }, 'Tidak ada internet, video belum bisa diputar. Kartu dan mode darurat tetap bisa dipakai.'), btn); return; }
    const vid = h('video', { controls: true, playsinline: true, preload: 'metadata', poster: '/v/' + v.poster, src: '/v/' + v.file, 'aria-label': 'Video ' + c.title }, v.captions ? h('track', { kind: 'captions', srclang: 'id', label: 'Indonesia', src: '/v/' + v.captions }) : null);
    const cc = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false' });
    const setCC = on => { const tt = vid.textTracks[0]; if (tt) tt.mode = on ? 'showing' : 'disabled'; cc.setAttribute('aria-pressed', String(on)); cc.textContent = on ? 'Takarir: nyala (ketuk untuk mematikan)' : 'Takarir: mati (ketuk untuk menyalakan)'; store.set('takarir', on); };
    cc.addEventListener('click', () => setCC(!store.get('takarir', false)));
    vid.addEventListener('loadedmetadata', () => setCC(store.get('takarir', false)), { once: true });
    vid.addEventListener('error', () => stage.replaceChildren(h('p', { class: 'meta' }, 'Video tidak dapat dimuat sekarang. Ikuti langkah pada kartu.'), btn));
    stage.replaceChildren(vid, ...(v.captions ? [cc] : [])); setCC(store.get('takarir', false)); vid.play().catch(() => {});
  };
  const btn = h('button', { class: 'btn', type: 'button', onclick: play }, `Putar video (${mnt} menit, ±${mb} MB, butuh internet)`);
  stage.append(btn);
  return h('div', { class: 'box video' }, h('h3', {}, 'Video pelengkap'), stage, note);
}
function kartu(id) {
  const c = cardById(id);
  if (!c) return screen(h('h1', {}, 'Kartu tidak ditemukan'), h('a', { class: 'btn', href: '#/belajar' }, 'Ke daftar kartu'));
  const back = c.kind === 'siapkan' ? '#/siapkan' : (c.tile ? '#/' : '#/belajar');
  setTab(c.kind === 'siapkan' ? 'siapkan' : (c.tile ? 'darurat' : 'belajar'));
  const kids = [
    c.status !== 'terbit' ? h('p', {}, h('span', { class: 'draft' }, 'DRAF, belum disahkan')) : null,
    h('h1', {}, c.title),
    h('p', {}, rich(c.intro)),
  ];
  if (c.table) kids.push(h('table', {}, h('tr', {}, c.table.head.map(x => h('th', {}, x))), c.table.rows.map(r => h('tr', {}, r.map((x, i) => i ? h('td', {}, x) : h('th', {}, x))))));
  if (c.steps) kids.push(h('ol', { class: 'steps' }, c.steps.map(s => h('li', {}, h('b', {}, s.t), s.d, s.coach ? [' ', h('a', { href: s.coach === 'usia' ? '#/roboh/usia' : '#/coach/dewasa' }, 'Buka pemandu')] : null))));
  if (c.aed) kids.push(h('h2', {}, 'Memakai AED'), h('ol', { class: 'steps' }, c.aed.map(x => h('li', {}, splitLead(x)))));
  if (c.bayi) kids.push(h('h2', {}, 'Bayi'), h('ol', { class: 'steps' }, c.bayi.map(x => h('li', {}, splitLead(x)))));
  if (c.call119) kids.push(h('h2', {}, 'Menelepon 119'), h('a', { class: 'btn primary', href: '#/119' }, 'Buka panduan bicara dengan 119'));
  if (c.checklist) {
    const sk = c.storeKey || 'kotak'; const chk = store.get(sk, {});
    kids.push(h('div', { class: 'chk' }, c.checklist.map(x => h('label', {}, h('input', { type: 'checkbox', checked: !!chk[x], onchange: e => { chk[x] = e.target.checked; store.set(sk, chk); } }), x))));
  }
  if (c.extra) kids.push(h('p', {}, c.extra));
  { const vb = videoBox(c); if (vb) kids.push(vb); }
  if (c.jangan?.length) kids.push(h('div', { class: 'box jangan' }, h('h3', {}, 'Jangan'), ul(c.jangan)));
  if (c.legal) kids.push(h('div', { class: 'box legal' }, h('h3', {}, 'Sebelum menolong'), c.legal));
  kids.push(h('div', { class: 'box ingat' }, h('h3', {}, 'Ingat'), c.ingat));
  kids.push(h('details', {},
    h('summary', {}, 'Sumber'),
    h('ol', {}, c.sources.map(s => { const x = srcById(s.ref); return h('li', {}, `${x.publisher}. ${x.title} (${x.year}), ${String(s.loc).replace(/^TBD: /, 'halaman menunggu verifikasi: ')}`); })),
    h('p', { class: 'meta' }, `Kartu v${c.version}, ditinjau ${c.reviewed}${c.signoff ? `, disahkan ${c.signoff.by} ${c.signoff.date}` : ', belum disahkan'}. Konten ${DB.version}.`)));
  kids.push(h('p', {}, h('a', { href: back }, 'Kembali')));
  screen(...kids);
}

// ---------- Siapkan
function siapkan() {
  setTab('siapkan');
  const NUM = [['Gawat darurat medis', '119'], ['Darurat tunggal', '112'], ['Pemadam kebakaran', '113'], ['Polisi', '110']];
  const mine = store.get('catatan', {});
  const alamat = h('textarea', { rows: 3, placeholder: 'Contoh: Jl. …, gang …, pagar hijau, dekat masjid …' });
  alamat.value = store.get('alamat', '');
  alamat.oninput = () => store.set('alamat', alamat.value);
  const fields = [['igd', 'IGD RS Panti Rapih'], ['puskesmas', 'Puskesmas terdekat'], ['rt', 'Ketua RT/RW'], ['keluarga', 'Keluarga'], ['aed', 'Lokasi AED terdekat']].map(([k, l]) => {
    const i = h('input', { type: 'text' }); i.value = mine[k] || '';
    i.oninput = () => { mine[k] = i.value; store.set('catatan', mine); };
    return [h('label', {}, l), i];
  });
  const theme = h('input', {
    type: 'checkbox',
    checked: document.documentElement.dataset.theme === 'dark',
    onchange: e => window.setSiagaTheme(e.target.checked ? 'dark' : 'light'),
  });
  screen(
    h('h1', {}, 'Siapkan'),
    installBox(),
    h('p', { class: 'meta' }, 'Tersimpan hanya di perangkat ini. Tidak dikirim ke mana pun.'),
    h('h2', {}, 'Nomor penting'),
    h('div', {}, NUM.map(([n, v]) => h('div', { class: 'num' }, n, h('a', { href: 'tel:' + v }, v)))),
    h('h2', {}, 'Alamat rumah dan patokan'), alamat,
    h('h2', {}, 'Catatan saya'), fields,
    h('h2', {}, 'Kotak P3K'), h('a', { class: 'btn', href: '#/k/kotak-p3k' }, 'Isi kotak P3K rumah atau kantor'),
    h('h2', {}, 'Pengaturan'),
    h('div', { class: 'chk' }, h('label', {}, theme, 'Tema gelap')),
  );
}

function tentang() {
  setTab('belajar');
  screen(
    h('h1', {}, 'Tentang Kita Siaga'),
    h('p', {}, 'Bagian dari program KITA SIAGA, RS Panti Rapih Yogyakarta: membekali warga menolong dengan aman dan benar.'),
    h('p', {}, `Konten versi ${DB.version}, dibangun ${DB.builtAt.slice(0, 10)}. ${DB.release ? 'Rilis.' : 'Versi pengembangan: kartu berlabel DRAF belum disahkan.'}`),
    h('h2', {}, 'Sumber'),
    h('ol', {}, DB.sources.map(s => h('li', {}, `${s.publisher}. ${s.title} (${s.year}).`))),
    h('p', { class: 'meta' }, 'Urutan acuan: AHA 2025 untuk RJP, AED, dan tersedak; ERC 2025 First Aid untuk pertolongan pertama lain; IFRC 2025 untuk topik yang tidak dicakup ERC; aturan dan layanan Indonesia; materi internal hanya bila sejalan.'),
    h('p', { class: 'meta' }, 'Aplikasi ini tidak mengumpulkan data pribadi.'),
    h('p', {}, h('a', { href: '#/belajar' }, 'Kembali')),
  );
}

// ---------- router
const APP_VERSION = '__VERSION__';
let newer = false;
function maybeBanner() {
  const b = $('#banner');
  if (!newer) { b.hidden = true; return; }
  b.replaceChildren('ⓘ Versi baru tersedia.', h('button', { onclick: () => { navigator.serviceWorker.getRegistration().then(r => { if (r && r.waiting) { navigator.serviceWorker.addEventListener('controllerchange', () => location.reload()); r.waiting.postMessage('skip'); } else location.reload(); }); } }, 'Perbarui'));
  b.hidden = false;
}
function route() {
  stopCoach();
  if (!DB) return;
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/');
  if (!a) darurat();
  else if (a === 'roboh') roboh(b && FLOW[b] ? b : 'start');
  else if (a === 'coach') coachScreen(b);
  else if (a === '119') telp119();
  else if (a === 'belajar') belajar(b);
  else if (a === 'video') semuaVideo(b);
  else if (a === 'k') kartu(b);
  else if (a === 'siapkan') siapkan();
  else if (a === 'tentang') tentang();
  else darurat();
  app.focus({ preventScroll: true });
  // "Versi baru tersedia" tidak pernah muncul saat alur darurat terbuka
  if (['roboh', 'coach', '119'].includes(a)) $('#banner').hidden = true; else maybeBanner();
}
async function boot() {
  // tautan /k/<kartu> dari kode QR rambu → rute hash
  const m = location.pathname.match(/^\/k\/([a-z0-9-]+)\/?$/);
  if (m) history.replaceState(null, '', '/#/k/' + m[1]);
  try { DB = await (await fetch('/content.json')).json(); }
  catch { app.textContent = 'Tidak dapat memuat konten. Dalam keadaan darurat, telepon 119.'; return; }
  window.addEventListener('hashchange', route);
  if (APP_VERSION !== '__' + 'VERSION__' && APP_VERSION !== DB.version) newer = true;
  route();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
    fetch('/version.json', { cache: 'no-store' }).then(r => r.json()).then(v => { if (v.version !== DB.version) { newer = true; maybeBanner(); } }).catch(() => {});
  }
}
boot();

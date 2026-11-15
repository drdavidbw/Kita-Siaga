const VERSION = '__VERSION__';
const FILES = __FILES__;
const CACHE = 'kitasiaga-' + VERSION;
// Respons hasil pengalihan (mis. /index.html → /) TIDAK boleh dipakai menjawab navigasi: Chrome menolaknya (ERR_FAILED). Bungkus ulang.
const clean = r => (r && r.redirected) ? new Response(r.body, { status: 200, statusText: 'OK', headers: r.headers }) : r;
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kitasiaga-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/v/')) return; // video: selalu jaringan, tidak pernah disimpan service worker
  if (/(content|version)\.json$/.test(url.pathname)) {
    // jaringan lemah: tunggu paling lama 1,5 detik, lalu pakai salinan tersimpan
    const net = fetch(e.request).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; });
    const wait = new Promise(r => setTimeout(() => r(null), 1500));
    e.respondWith(Promise.race([net.catch(() => null), wait]).then(res => res || caches.match(e.request, { ignoreSearch: true }).then(c => c || net)));
    return;
  }
  // navigasi (termasuk /k/<kartu> dari kode QR rambu) selalu dilayani dari cache aplikasi: mode darurat tidak butuh jaringan
  if (e.request.mode === 'navigate') { e.respondWith(caches.match('./').then(r => r || caches.match('./index.html')).then(r => clean(r) || fetch(e.request)).catch(() => fetch(e.request))); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; }).catch(() => caches.match('./index.html'))));
});

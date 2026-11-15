# Deploy Kita Siaga (pertama kali) — dari komputer dr. David

Prasyarat: Node 18+ dan akun Cloudflare yang sama dengan domain kitasiaga.org.

```
cd "D:\Claude\Agentic AI\AGENTIC AI\projects\kitasiaga"
npx wrangler login
npx wrangler deploy
```
- `wrangler deploy` menjalankan `node build.mjs --release` lebih dulu (gagal bila ada kartu tanpa pengesahan atau tinjauan Nathan), lalu mengunggah dist, Worker, KV `WATCH`, cron 2 jam, dan memasang domain kitasiaga.org.
- Hasilnya juga muncul di alamat `kitasiaga.<akun>.workers.dev` (cukup untuk uji ponsel sebelum domain aktif).
- Pastikan kitasiaga.org sudah menjadi zona di akun Cloudflare yang sama.

Setelah itu (rahasia pengawas; tiap perintah meminta nilainya, tidak ditulis di berkas):
```
npx wrangler secret put CF_ACCOUNT_ID        (ID akun: `npx wrangler whoami`)
npx wrangler secret put CF_API_TOKEN         (izin Account Analytics: Read dan D1: Read)
npx wrangler secret put ADMIN_TOKEN          (acak, min. 32 karakter)
npx wrangler secret put TELEGRAM_BOT_TOKEN   + TELEGRAM_CHAT_ID   atau   ALERT_WEBHOOK_URL (ntfy)
```
Cek: buka `https://kitasiaga.org/api/health` (bagian watcher harus kv, apiToken, channel = true), lalu `GET /api/usage` dengan `Authorization: Bearer <ADMIN_TOKEN>` sekali: `problems` harus kosong.
Redirect Rule di zona pantirapih.com: kitasiaga.pantirapih.com → https://kitasiaga.org (pertahankan path dan query, 301).
Rate Limiting Rule untuk /api/* (mis. 30 permintaan per menit per IP).

## Video pelengkap (Fase 2)
- Berkas ada di `media/` dan disalin build ke `dist/v/`; tidak masuk precache. Dilayani Worker di `/v/<berkas>` dengan dukungan Range (aset statis Cloudflare tidak melayani Range, Safari butuh itu). Tanpa R2.
- Setelah `wrangler deploy`: buka `https://kitasiaga.org/k/rjp-aed-dewasa`, tekan "Putar video", geser posisi video; cek di iPhone Safari dan Android Chrome. `curl -sI -H "Range: bytes=0-9" https://kitasiaga.org/v/rjp-aed-dewasa.mp4` harus 206 dengan Content-Range.
- Tambah video baru: taruh mp4 + jpg di `media/`, isi field `video` di kartu (lihat kartu rjp-aed-dewasa). Build gagal bila berkas atau tinjauan Nathan tidak ada; bila versi kartu berubah, video otomatis disembunyikan (usang).

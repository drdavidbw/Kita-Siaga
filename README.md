# Kita Siaga

Aplikasi pertolongan pertama gratis untuk masyarakat (PWA, offline-first, bahasa Indonesia), RS Panti Rapih Yogyakarta. https://kitasiaga.org

- `content-src/` kartu dan sumber (setiap klaim medis wajib bersumber; isi disahkan dr. David Ong)
- `src/` aplikasi (tanpa framework), `worker/` Cloudflare Worker (video Range, pengawas batas)
- `media/` video pelengkap · `build.mjs` validasi dan bundel ke `dist/`
- `node build.mjs` pengembangan · `node build.mjs --release` gagal bila ada kartu tanpa pengesahan/tinjauan
- Deploy: lihat `DEPLOY.md`. Uji: `node worker/video.test.mjs`, `node worker/usage-watch.test.mjs`

Isi medis bukan pengganti penanganan profesional. Dalam keadaan darurat hubungi 119.

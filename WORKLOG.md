# WORKLOG — Kita Siaga (aplikasi publik pertolongan pertama) — Fase 0/1

One-line: build log for Kita Siaga, the free public PWA at kitasiaga.org (alias lama kitasiaga.pantirapih.com dialihkan; spin-off of SiagaMed). Tier 1 (publik, kesehatan) → Nathan review + Dave sign-off before anything ships.

Blueprint: Claude Doc "Kita Siaga — Blueprint & System Design v0.2" (https://claude.ai/artifact/ULgscdwLnGk4owbtJ7ANxz)
Sources: `D:\Claude\Agentic AI\Modul Kedokteran Emergency\Kita SIAGA` (Modul, Guidelines, Legal, Videos).
Decisions: [[2026-11-14-bezalel-kitasiaga-decisions]]
Started: 2026-11-14 (Bezalel role, cloud session)

## Planned steps
1. Scaffold `projects/kitasiaga/` (build.mjs, content-src, src, worker, wrangler.jsonc), no runtime dependencies
2. Build validator: sitasi [n] valid, sumber dikenal, lokasi wajib, status/signoff, `--release` menolak kartu tanpa signoff dan sitasi TBD, bundel < 1 MB
3. Port Kartu awam 1–5 + luka bakar, kejang, nyeri dada, stroke, kotak P3K dari handbook (hlm. dicatat)
4. PWA: Darurat (alur "roboh", pemandu RJP 110/menit, skrip 119), Belajar, Siapkan, deep link `/k/<kartu>`, service worker
5. Pengawas batas Cloudflare (peringatan dini 70/90/100%) + tes
6. Uji: build, uji rute di jsdom, tes pengawas
7. Catatan arsitektur `entities/tools/kitasiaga.md`, INDEX.md, catatan pendekatan di `concepts/`

## Done-checklist (append-only)
- [x] Proyek berjalan dari `projects/kitasiaga/dist` (`node build.mjs`, `node serve.mjs`), bundel 44 KB
- [x] Setiap kartu punya ≥1 sumber dengan lokasi; build gagal bila tidak
- [x] `node build.mjs --release` gagal selama ada kartu tanpa signoff dr. David (diuji, 16 galat)
- [x] 11 kartu awam dipindah; semua berlabel DRAF
- [x] 22 rute diuji di jsdom tanpa galat; pemandu RJP berdetak (diuji 1,3 detik)
- [x] Pengawas batas: 10 tes lulus (ambang, dedupe harian, kegagalan baca diberitahukan sekali)
- [ ] Sitasi AHA 2025 sampai tingkat halaman (PDF Bagian 6 dan 7 belum ada di folder Guidelines)
- [ ] Kartu 6, 7, 9 awam + kartu P3K baru (alergi, cedera kepala, tulang-otot-sendi, panas-dingin) dipindah
- [ ] Track remaja (9 kartu) dan anak (7 misi)
- [ ] Perbaikan deck "BHD Awam dr maya.pptx" slide 13 dan verifikasi slide 31–34
- [ ] Teks kewajiban menolong diperiksa bagian hukum RS; pemberitahuan privasi
- [ ] Uji di perangkat nyata: mode pesawat setelah satu kunjungan; uji 5 orang awam (gerbang Fase 1)
- [ ] Nathan review (Tier 1) dan signoff dr. David per kartu
- [ ] Deploy: repo GitHub KitaSiaga, Workers Builds, domain kitasiaga.org + Redirect Rule dari kitasiaga.pantirapih.com (pertahankan path dan query), KV `WATCH` + secrets pengawas

NEXT: Dave menambahkan PDF AHA 2025 Bagian 6 dan 7 ke `Guidelines/`; lalu ganti semua `loc: 'TBD: …'` di `content-src/cards-awam.mjs` dengan halaman nyata, lanjut kartu 6, 7, 9, dan kartu P3K baru dari IFRC 2025 (halaman di blueprint).

## Catatan teknis
- Ruang kerja sesi ini tidak boleh menghapus berkas; `build.mjs` menimpa `dist/` bila `rm` ditolak. Di Windows Dave berjalan normal.
- Pengawas membaca pemakaian lewat GraphQL (`d1AnalyticsAdaptiveGroups`, `workersInvocationsAdaptive`) dan ukuran DB lewat REST D1 (`file_size`). Nama bidang GraphQL diambil dari dokumentasi Cloudflare, belum dijalankan terhadap akun asli: jalankan `GET /api/usage` sekali setelah token dipasang untuk memastikan tidak ada `problems`.

- [x] 2026-11-14 AHA 2025 PDF ditemukan (Modul Kedokteran Emergency); sitasi hlm. kartu 2, 3, 4 diisi (S431, S438, S452–S473). Catatan: kartu 4 sudah sesuai AHA 2025 (5 tepukan + 5 hentakan, dewasa). Belum didukung AHA, hanya buku pegangan: 'sendirian tanpa telepon' (dewasa dan anak), napas bantuan tenggelam, bantalan AED bayi depan-belakang. Perlu cek ERC/IFRC atau Nathan.
- [ ] TBD tersisa: posisi-pemulihan (ERC 2025 First Aid).

- [x] 2026-11-14 (siang) Dave: Bagian 6 dan 7 AHA disahkan -> kartu rjp-aed-dewasa, rjp-anak-bayi, tersedak diberi signoff dan status terbit. AHA 2024 tenggelam (e511) dan ERC 2025 First Aid (hlm. 5) dikutip; langkah tenggelam diubah: tanpa angka '5 napas' (AHA tidak menyebut jumlah). Bantalan AED bayi depan-belakang: ERC PLS hlm. 15 (<25 kg).
- [ ] Masih belum diverifikasi sumber: 'sendirian tanpa telepon' pada anak/bayi (RJP 2 menit dulu) dan dewasa (cari AED dulu).
- [ ] 8 kartu belum signoff; rilis publik tetap diblokir sampai semua ditandatangani dan lolos review Nathan.

## 2026-11-14 (sore) — Nathan R1 = BLOCK; perbaikan kode, tiga jalur
- Ditambah jalur Remaja dan Anak SD: `content-src/cards-shared.mjs` (15 kartu awam+remaja, semua DRAF, signoff kosong; triase hanya awam), `cards-anak.mjs` (101–107, DRAF). Sumber baru hb-remaja-2026, hb-anak-2026. Isi dari buku pegangan dan IFRC; HANYA buku pegangan (perlu keputusan dr. David/Nathan): siaga-bencana, triase-bencana, gigitan anjing (anak-luka-kecil), pelepasan helm (evakuasi). Lencana anak: centang tersimpan di perangkat saja.
- Nathan R1 (lihat NATHAN_REVIEW_R1.md): 9 blocker. Sudah dikerjakan di kode: B1 alur roboh kini bertanya dewasa/anak/bayi/tenggelam dan pemandu memakai kedalaman sesuai usia; kartu 3 punya urutan sendiri, kartu "Tenggelam" baru (3.5). B2 cabang "tidak ada telepon" (aturan internal dr. David, diberi label), `a3` dan `sadar` punya jalan lanjut, tes graf alur di build. B3 pertanyaan trauma sebelum posisi pemulihan, juga di langkah kartu. B4 content.json/version.json maks 1,5 detik lalu pakai cache. B5 jalur aset absolut (/app.js dst). B6 APP_VERSION disuntik saat build, banner muat ulang setelah controllerchange. B7 sebagian: visibilitychange menyambung ulang pemandu; TETAP perlu uji di Android dan iPhone sungguhan. B9 kalimat "Hukum Indonesia mewajibkan" diganti netral, `legalReview: pending` memblokir --release. B8 `--release` kini juga wajib field `nathan`.
- Kartu yang isinya berubah dan perlu disahkan ulang dr. David serta ditinjau ulang Nathan: rjp-aed-dewasa, rjp-anak-bayi, posisi-pemulihan, aman-panggil-119, tenggelam (baru). Status kini DRAF. `--release` akan gagal sampai itu selesai.
- Belum: W1–W15 (hierarki ERC, sitasi halaman, nyeri dada vs aspirin, watcher KV/alert), uji perangkat nyata, pemeriksaan hukum RS, uji 5 orang awam.
- 14:30: dr. David mengesahkan 5 kartu yang diubah (rjp-aed-dewasa, rjp-anak-bayi, posisi-pemulihan, aman-panggil-119, tenggelam), 15 kartu remaja/bersama, dan 7 kartu anak. Kartu yang hanya bersumber buku pegangan (siaga-bencana, helm) dipertahankan atas keputusan dr. David. Gigitan anjing/kucing/monyet kini bersumber Buku Saku Rabies Kemenkes 2019 (hlm. 6, 17–18; sumber baru kemenkes-rabies-2019), ditambahkan ke kartu gigitan-sengatan dan anak-luka-kecil. triase-bencana (khusus awam) tetap DRAF: belum disebut dr. David. Sisa gerbang --release: field nathan (tinjauan ulang Nathan) dan legalReview aman-panggil-119.
- Nathan R2 (NATHAN_REVIEW_R2.md): PASS WITH CONDITIONS untuk isi kartu; rilis tetap DIBLOKIR. Diperbaiki: pemandu tekan dada kini bertanya usia (tombol Darurat dan tautan kartu anak); tanpa telepon: dewasa = aturan dr. David, anak/bayi/tenggelam = RJP ±1 menit dulu (ERC PLS hlm. 15; dr. David boleh menimpa); kedinginan: 119 untuk semua kasus + menghangatkan; pingsan: tidak sadar = 119 segera (IFRC hlm. 400–403); judul "KEWAJIBAN MENOLONG" diganti "Sebelum menolong"; --release kini mensyaratkan legalReview: 'cleared'. Field nathan R2 diberikan ke kartu yang lolos. Kartu DRAF lagi (perlu tanda tangan ulang): rjp-anak-bayi, kedinginan, pingsan; triase-bencana tetap DRAF. Belum ditinjau Nathan: perdarahan, luka-bakar, kejang, nyeri-dada, stroke, kotak-p3k, siaga-bencana, aman-panggil-119, kartu anak-luka-kecil (label halaman).
- 15:05: dr. David: semua kartu disahkan (termasuk rjp-anak-bayi, kedinginan, pingsan); pemeriksaan hukum RS selesai ("all clear") → aman-panggil-119 legalReview: cleared; uji pemandu RJP di perangkat nyata selesai ("done"; hasil rinci belum dicatat, minta dr. David menulis ponsel dan hasilnya). Triase bencana ditulis ulang memakai algoritma START (REMM + Bazyar 2019, sumber baru start-remm dan bazyar-2019); isinya baru, jadi masih DRAF sampai dr. David membacanya. Nathan R3 diminta untuk semua kartu sisa.
- 15:40 Nathan R3 (NATHAN_REVIEW_R3.md): PASS WITH CONDITIONS. Diperbaiki: nyeri-dada (penyimpangan aspirin ditulis eksplisit sebagai kebijakan Kita Siaga yang disahkan dr. David, obat angina sendiri, AED, napas), luka-bakar (119, kimia, listrik; IFRC 288–290), kejang (cek napas dulu, IFRC 398), anak-luka-kecil (label halaman IFRC), triase-bencana (pemimpin triase ditunjuk petugas, HITAM = kecil kemungkinan selamat, catatan gelap/dingin dan keputusan internal), rujukan "Kartu 4" diganti "posisi pemulihan", tombol 119 di langkah usia. Field nathan R3 diberikan ke 13 kartu. Kartu yang isinya berubah dan perlu tanda tangan ulang: nyeri-dada, luka-bakar, kejang; triase-bencana tetap DRAF.
- Gerbang rilis tersisa di luar kartu: catatan uji perangkat nyata (model, OS, hasil), uji 5 orang awam, watcher W11–W15 (KV, alert setelah kirim, dead-man ping, jalankan /api/usage sekali), catatan entities/tools/kitasiaga.md.
- 16:10 dr. David mengesahkan triase-bencana (START). Tersisa tanda tangan ulang: nyeri-dada, luka-bakar, kejang.
- 16:50 dr. David mengesahkan nyeri-dada, luka-bakar, kejang. Domain utama kitasiaga.org (kitasiaga.pantirapih.com dialihkan di Cloudflare); wrangler.jsonc memakai kitasiaga.org, QR rambu harus memakai kitasiaga.org. Watcher W11–W15 diperbaiki (kunci dedupe setelah kirim sukses, notify tidak melempar, tanpa KV tetap mengirim, peringatan saat pengawas buta atau gagal, detak mingguan Senin, anggaran lunak paket berbayar, ADMIN_TOKEN min. 32 karakter dengan banding SHA-256, /api/health untuk cek konfigurasi, DRY_RUN untuk /api/usage); 16 uji lulus. Catatan entities/tools/kitasiaga.md diperbarui. Protokol uji ponsel dan 5 orang awam: UJI_LAPANGAN.md.
- 17:20 DEPLOY pertama: Worker `kitasiaga` aktif di Cloudflare (wrangler deploy oleh dr. David; domain kitasiaga.org terpasang setelah rekaman A/AAAA IONOS di apex dihapus). KV `kitasiaga-watch` (id 7cc2eb5c…) terikat sebagai WATCH. Secret terpasang: CF_ACCOUNT_ID, CF_API_TOKEN (dirotasi setelah sempat tertulis di baris perintah), ALERT_WEBHOOK_URL (ntfy), ADMIN_TOKEN. /api/health: kv, apiToken, channel, adminToken = true, problems kosong; cron berjalan (lastRun 10:00 UTC). Pengiriman peringatan ke ponsel dikonfirmasi dr. David. Belum: GET /api/usage pertama (problems harus kosong), Redirect Rule kitasiaga.pantirapih.com → kitasiaga.org (path dan query), Rate Limiting Rule /api/*, uji ponsel nyata (UJI_LAPANGAN A), uji 5 orang awam (B), pengingat kedaluwarsa token API 1 tahun.
- 10:46 usage-watch: galat 'Unexpected end of JSON input' dari /api/usage → balasan CF kosong; kini pesan memuat HTTP status + cuplikan balasan. Perlu deploy ulang.
- 10:49 usage-watch: GraphQL HTTP 400 balasan kosong. Kueri dipecah (workers / d1), ditambah verifikasi token + user-agent pada galat. Perlu deploy ulang.
- 10:50 usage-watch: tokens/verify juga 400 kosong → header Authorization cacat; token dibersihkan (trim/kutip) + diagnosis panjang token. Deploy ulang.
- 14:33 usage-watch: secret CF_API_TOKEN tetap 1 karakter setelah isi ulang; /api/health kini menandai token pendek (<30). Dave isi ulang via dashboard.
- 14:48 usage-watch: token 53 kar. tersimpan; GraphQL 'not authorized for that account' → cek CF_ACCOUNT_ID & izin token; verifikasi kini lewat endpoint akun. ADMIN_TOKEN sempat terlihat sebagian di tangkapan layar → putar ulang.
- 14:57 usage-watch SELESAI: /api/usage nyata (requests 1352/100000, rowsRead 2685, rowsWritten 0), problems kosong. dbBytes 'unknown' wajar sampai D1 dibuat (Fase 3). ADMIN_TOKEN terlihat penuh di tangkapan layar → WAJIB diputar.
- 15:27 SW: navigasi dijawab respons hasil redirect (/index.html→/) → ERR_FAILED di peramban yang sudah memasang SW (incognito normal). Perbaikan: clean() bungkus ulang + navigasi pakai './'; hash versi kini memuat sw.js. Deploy ulang.
- 15:54 UJI_LAPANGAN dilaporkan Dave: A1–A4 LULUS, B (uji orang awam) LULUS. Rincian (model HP, OS, jumlah penguji, temuan) belum dicatat — UNCLEAR sampai Dave kirim. SW sudah diperbaiki (lihat entri sebelumnya).
- 15:55 Dave konfirmasi: kitasiaga.org terbuka normal di Chrome biasa setelah deploy + hapus SW lama. Gerbang rilis TUTUP.
- 16:05 Atas perintah Dave: (1) nyeri-dada: langkah 'Aspirin: kebijakan Kita Siaga' dihapus + sumber ERC aspirin dicabut (kartu berubah setelah R3; perlu cek Nathan bila Dave mau). (2) Pemandu RJP anak/bayi: tombol 1 penolong (30:2) / 2 penolong (15:2), peringatan tukar peran sesuai mode. ADMIN_TOKEN sudah diputar Dave. Deploy ulang.
- 16:06 Fase 2 dimulai: VIDEO_PLAN.md (prinsip, format, hosting R2 usulan, gelombang, naskah percontohan RJP dewasa). Menunggu 3 keputusan Dave.
- 16:10 Fase 2: video percontohan rjp-aed-dewasa_pilot.mp4 (88 dtk, 1,8 MB, 720x1280) + pipeline di video/pipeline (tts.py espeak-ng 'id', make_video.py, render.py). Suara espeak = DRAF; suara final perlu mesin dengan akses model (mis. Piper id_ID di PC Dave). Naskah belum diperiksa Nathan, belum disetujui Dave.
- 16:42 Video RJP/AED dewasa versi animasi orisinal (rjp-aed-dewasa_animasi.mp4, 88 dtk, 2,3 MB) + video/pipeline/render2.py, art.py. Karya orisinal; video St John Ambulance TIDAK dipakai (hak cipta). Suara espeak = draf. Belum diperiksa Nathan / disetujui Dave. Gaya gambar v3 disetujui sementara oleh Dave ('render'). Catatan: gambar tokoh masih sederhana.
- 17:06 Video Dreamina (30 dtk, AI) diedit: rjp-aed-dewasa_dreamina_edit.mp4 (87 dtk, 5,6 MB) — diperlambat 2–3x, teks layar asli (salah ketik AI) ditutup dan diganti teks naskah, suara asli diganti narasi naskah (espeak draf). MASALAH VISUAL footage AI yang tidak bisa diperbaiki: tangan menekan di perut bawah/dekat ikat pinggang (bukan tengah dada), adegan masker oksigen (dibuang), tidak ada peraga napas bantuan. Perlu dibuat ulang di Dreamina.
- 2026-11-15 22:xx Fase 2, video RJP/AED dewasa (animasi Python/PIL + Edge-TTS GadisNeural, bukan versi espeak/Dreamina di atas): Dave menyetujui isi video. Nathan V1 (NATHAN_REVIEW_V1_video-rjp-aed-dewasa.md): PASS WITH CONDITIONS; BLOCKER megap-megap diperbaiki di v5. KONDISI TERBUKA K1: rangsang nyeri ada di video tapi tidak di kartu (keputusan dr. David: ubah kartu atau buang adegan); K2: 16:9 157 dtk, bukan 9:16 seperti rencana. Kelemahan W1 (30:2 dan "tidak terlatih cukup tekan" tidak diucapkan), W2 ("ketika diminta" di adegan AED).
- 2026-11-15 22:xx Integrasi app: `media/` (mp4 720p 4,3 MB + poster), kartu `rjp-aed-dewasa.video`, build memvalidasi berkas, versi kartu (`stale`), tinjauan Nathan, menyalin ke `dist/v/` di luar precache; `serveVideo` di Worker (Range 206, 10 uji), `run_worker_first` + `/v/*`, SW melewati `/v/`, kotak "Video pelengkap" di kartu (tidak mengunduh sebelum ditekan, pesan bila offline/gagal, label suara buatan komputer). Build dev dan --release OK (bundel 97,4 KB, video tidak dihitung), uji jsdom online/offline lulus. BELUM DEPLOY (menunggu konfirmasi dr. David): `npx wrangler deploy`, lalu uji putar di iPhone dan Android (Range) dan geser posisi video.
- [x] K1 diputuskan 2026-11-15: kartu diubah ke v0.1.1 · [ ] Uji video di iPhone Safari dan Android Chrome setelah deploy · [ ] Tambah W1/W2 di video v6 bila dr. David setuju
- 2026-11-15 22:45 dr. David: ubah kartu (rangsang nyeri masuk kartu rjp-aed-dewasa v0.1.1, label kebijakan Kita Siaga, tanpa sitasi palsu) dan izin deploy. Deploy dijalankan dr. David dari komputernya (wrangler login ada di sana).
- 2026-11-15 23:0x Tombol 'Pasang di ponsel' (installBox): Android/Chrome lewat beforeinstallprompt, iPhone/Chrome tanpa event diberi petunjuk, hilang bila standalone atau appinstalled; tampil di layar Darurat (bawah) dan Siapkan (atas). Uji jsdom 4 skenario lulus. Perlu deploy ulang.
- 2026-11-16 13:5x dr. David: rangsang nyeri DIHAPUS dari kartu (v0.1.2) dan video (v6, 153 dtk); alasan: awam tidak perlu, menunda tindakan. Menggantikan keputusan 2026-11-15 22:45. Media app diganti ke v6. Perlu deploy ulang.

## 2026-12-17: seri 12 video 16:9 dipasang (belum disahkan, belum didorong)
- Sumber: `Videos/v1-animasi/out/final/16x9` (01 sampai 12). 02 dan 03 berformat 4:4:4 (tidak bisa diputar di banyak ponsel; 304 dan 217 MB), di-encode ulang ke 720p yuv420p BT.709. 05 sampai 12 memakai berkas asli. Takarir sudah menempel di video; `.srt` tidak dipasang.
- Video 02 menggantikan v6 pada kartu `rjp-aed-dewasa`; perlu pengesahan ulang.
- `build.mjs`: `approved` wajib hanya untuk rilis; `video.hold` mengeluarkan video yang menunggu keputusan dari aplikasi.
- Ditahan: 01 (LINDUNGI), 07 (aspirin), 09 (lepas helm), 11 (adrenalin kedua). Lihat `NATHAN_REVIEW_V2_video-seri-16x9.md`.
- Uji (build dev, Chrome ponsel): 8 video terpasang, putar dan seek lolos, tanpa galat. Build rilis sengaja gagal sampai `approved` diisi.

## 2026-12-17: kartu alergi v0.1.1 dan kartu cedera-kepala v0.1.1 dengan isi helm (disahkan dr. David, didorong)
- Video 10 seri 16x9 sudah tayang (versi 9534f9f47f). Alergi (11) dan Cedera kepala (09) ditahan.
- Alergi: tambah langkah suntikan kedua. Isi helm digabung ke kartu cedera-kepala; video 09 dipasang di sana. Lihat NATHAN_REVIEW_V3.

## 2026-12-17 malam: video 06-11 diganti (logo Kita Siaga di kiri atas)
- Sumber 06-11 kembali 4:4:4 (tidak bisa diputar di banyak HP); di-encode ulang 720p yuv420p BT.709 (1-3 MB per video).
- Takarir WebVTT (line 72%, di atas label langkah). Video 10 (asma) sudah punya takarir menyatu, jadi tanpa tombol CC.

## 2026-12-31: video 13 "Saat Gempa Datang" dipasang di kartu Siaga bencana (disahkan dr. David, didorong)
- Sumber: `Videos/v1-animasi/out/final/16x9/13 Saat Gempa Datang 16x9.mp4` (1080p, 123 dtk). Di-encode ulang 720p yuv420p BT.709 (7,4 MB), poster detik 18, takarir WebVTT dari .srt (line 72%).
- Kartu `siaga-bencana` v0.1.0 mendapat field `video`; tampil di kartu dan di "Semua video" (awam, remaja).
- Nathan V4: LULUS DENGAN CATATAN (isi tambahan video belum ada di kartu; logo Siaga Bencana). Lihat NATHAN_REVIEW_V4_video-saat-gempa-datang.md.
- 13:xx Kartu `siaga-bencana` v0.2.0 (atas instruksi dr. David): langkah gempa mengikuti video, "Ikuti BMKG dan BPBD", sumber BNPB 2019, BMKG, ShakeOut ditambahkan ke sources.mjs. Video: alamat bencana.pantirapih.com dihapus dari kartu penutup (master 16:9 dan 9:16 di Videos/v1-animasi/out/final ikut diganti; aslinya disimpan di _backup_url). `cardVersion` 0.2.0. Nathan V4 diperbarui: LULUS.
- 13:0x Atas instruksi dr. David: judul kartu `siaga-bencana` diganti "Siaga bencana" menjadi "Gempa bumi" (v0.2.1, id dan isi tidak berubah; `cardVersion` video ikut 0.2.1).
- 13:1x Atas instruksi dr. David: langkah Banjir dan erupsi serta Kebakaran, tas siaga bencana, dan peran warga dipindah dari kartu Gempa bumi (`siaga-bencana` v0.3.0) ke kartu baru `banjir-erupsi-kebakaran` (teks lama tidak diubah, sumber Kartu 9 buku pegangan remaja). Kartu Gempa bumi: jangan dan ingat diselaraskan dengan video; `cardVersion` video 0.3.0.

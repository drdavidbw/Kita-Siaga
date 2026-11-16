# Nathan — tinjauan video "RJP & AED Dewasa" (Tier 1, aturan 18)

Tanggal: 2026-11-15. Yang ditinjau: naskah 9 adegan di `Videos/anim/scenes.py` dan video akhir v4 (156 dtk), dibandingkan dengan kartu `rjp-aed-dewasa` v0.1.0 (disahkan dr. David 2026-11-14), AHA 2025 Bagian 7, ERC 2025 BLS, IFRC 2025. Dibaca dulu sebelum membaca pembelaan pembuatnya.

**Putusan: PASS WITH CONDITIONS.** Satu BLOCKER ditemukan dan sudah diperbaiki (video v5). Dua kondisi menunggu keputusan dr. David.

## BLOCKER (sudah diperbaiki di v5)
- **B1. Napas megap-megap tidak disebut di adegan cek napas.** Kartu (intro dan langkah 4) dan AHA S455 menyebut napas megap-megap bukan napas normal; narasi v4 hanya "apabila tidak ada napas". Kesalahan awam yang paling mahal: menganggap megap-megap sebagai bernapas, lalu menunda tekan dada. Perbaikan v5: narasi "Apabila tidak ada napas, atau hanya megap-megap, lakukan kompresi dada" dan label layar "TIDAK ADA NAPAS / MEGAP-MEGAP → KOMPRESI DADA". Diperiksa pada frame akhir adegan.

## KONDISI (butuh keputusan dr. David)
- **K1. Rangsang nyeri (adegan 1) tidak ada di kartu.** Kartu hanya "Tepuk kedua bahu dan panggil keras"; AHA 2025 untuk awam sama. IFRC 2025 hanya menyebut rangsang nyeri (remas jari, cubit punggung tangan) dalam skala AVPU, bukan untuk awam memutuskan RJP; cubit otot leher-bahu di video tidak ada di sumber mana pun yang saya buka. Prinsip rencana video no. 1: kartu sumber kebenaran, video tidak boleh menambah klaim. Dua jalan: (a) kartu diubah dan disahkan ulang dengan sumbernya, lalu video dinyatakan sesuai; (b) adegan nyeri dibuang dari video. Selama belum diputuskan, video terbit dengan catatan deviasi ini di metadata (`deviasi`). Risiko praktis: awam menunda 119 sambil mencubit korban; narasi sudah menutup dengan "segera panggil bantuan".
- **K2. Video 16:9, 157 dtk, 14 MB, bukan 9:16 60–90 dtk seperti VIDEO_PLAN.** Mayoritas pemakai di ponsel; layar landscape penuh teks kecil. Untuk app dipakai versi 720p (±6–7 MB) dengan tombol layar penuh. Versi 9:16 yang dipecah per adegan layak dipertimbangkan di gelombang berikutnya. Bukan penghalang rilis.

## KELEMAHAN (sebaiknya diperbaiki, tidak menghalangi)
- W1. Adegan napas bantuan: narasi "beri dua napas bantuan" tanpa rasio 30:2 dan tanpa kalimat kartu "tidak terlatih atau ragu? cukup tekan terus". Awam bisa mengira napas bantuan wajib. Tambahkan satu kalimat di versi berikutnya; sementara kartu di bawah video memuat kalimat itu.
- W2. Adegan AED: "hentikan kompresi, lalu lakukan analisa AED" dan "lanjutkan kompresi ketika diminta". AHA S471: RJP berlanjut sampai AED terpasang dan menganalisis (adegan bantalan benar menyebut kompresi terus jalan), dan setelah kejutan langsung tekan lagi. Kartu: "langsung tekan lagi". Kata "ketika diminta" bisa menunda; ganti dengan "langsung".
- W3. Label "Suara buatan komputer" tidak ada di video (atas permintaan dr. David "biarkan"); prinsip 4 rencana video mewajibkannya. Dipenuhi di app: label tetap di bawah pemutar.
- W4. Takarir adegan 1 memuat "RANGSANG NYERI"; ikut K1.

## Yang solid
- Angka: 100–120/menit, 5–6 cm, ganti penekan tiap 2 menit, bantalan kanan-bawah selangka dan kiri-bawah ketiak, semua cocok dengan kartu. "Jangan memeriksa nadi" konsisten. Adegan JANGAN memuat tiga larangan kartu hampir kata demi kata.
- Cek visual: lengan korban ada di semua adegan, kartu 119 tidak menimpa HUD, tidak ada garis hitam, label akhir adegan 3 terbaca.

## Syarat tayang
1. K1 diputuskan dr. David (catat di WORKLOG). 2. Video terhubung ke kartu v0.1.0; bila kartu berubah, video ditandai usang otomatis (pagar di build). 3. Video tidak ikut precache; mode darurat tidak tergantung video.

## Tindak lanjut 2026-11-15 (malam)
- **K1 selesai:** dr. David memutuskan mengubah kartu. Kartu `rjp-aed-dewasa` naik ke v0.1.1 dengan kalimat rangsang nyeri, diberi label eksplisit "Kebijakan Kita Siaga, disahkan dr. David Ong 2026-11-15" (tidak diberi sitasi seolah-olah dari AHA/ERC; sumber tertulis hanya menyebut rangsang nyeri dalam skala AVPU). Video v5 kini sesuai kartu; bidang `deviasi` dihapus. Nathan belum meninjau ulang teks kartu baru: tandai bila dr. David ingin.

## Keputusan akhir 2026-11-16
dr. David menarik rangsang nyeri dari kartu dan video: penolong awam tidak perlu memeriksa itu karena dapat memperpanjang waktu sebelum tindakan. Sesuai dengan temuan K1 (tidak bersumber untuk awam). Kartu v0.1.2 (teks cek respons kembali ke tepuk bahu dan panggil keras), video v6 (adegan 1 tanpa rangsang nyeri, 153 dtk). K1 selesai; tidak ada deviasi dari kartu yang tersisa.

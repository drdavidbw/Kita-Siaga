# Kita Siaga — Fase 2: video (rencana, draf 14 Nov 2026)

Status: DRAF untuk disetujui dr. David Ong. Belum ada video dibuat.

## Prinsip
1. **Kartu tetap sumber kebenaran.** Naskah video hanya memadatkan teks kartu yang sudah bertanda tangan. Tidak ada klaim medis baru. Bila naskah butuh klaim baru, ubah kartunya dulu (alur kartu: Nathan, lalu Dave).
2. **Video bukan syarat darurat.** Mode darurat dan kartu harus tetap jalan tanpa video dan tanpa jaringan. Video hanya pelengkap saat belajar.
3. **Tidak di-precache.** Berkas video besar tidak boleh masuk daftar cache service worker (paket aplikasi sekarang ±95 KB dan harus tetap kecil). Video diputar daring; boleh disimpan sesuai permintaan dengan batas ukuran.
4. **Suara sintetis diberi label** "Suara buatan komputer" pada pembuka atau keterangan video. Subtitel Indonesia selalu aktif (banyak orang menonton tanpa suara).
5. **Gerbang rilis video:** naskah ditandatangani Dave → Nathan memeriksa naskah dan video akhir → Dave menyetujui video. Nomor versi kartu dicatat di tiap video; kartu berubah → video ditandai usang.

## Format
- Tegak 9:16, 60–90 detik, teks besar, kontras tinggi, tanpa musik yang menutupi suara.
- Satu ide per video; tutup dengan satu kalimat "Ingat" dari kartu.
- Anak SD: maks. 60 detik, bahasa sangat sederhana, tanpa gambar luka nyata.
- Tanpa gambar luka atau korban nyata; ilustrasi sederhana. Tidak memakai foto orang yang bisa dikenali.

## Hosting (DIPUTUSKAN 2026-11-15: Worker + aset statis, bukan R2; lihat concepts/serve-video-through-worker-for-range)
_Teks lama di bawah dipertahankan sebagai riwayat._

- Berkas video di R2 (tier gratis), disajikan lewat Worker di `/v/<id>.mp4` dengan cache. Aset statis Worker punya batas ukuran berkas, jadi video tidak ditaruh di `dist/`.
- Pengawas pemakaian ditambah: ukuran R2 dan permintaan video, peringatan 70/90/100% seperti yang sudah ada.

## Urutan pembuatan (usulan)
Gelombang 1 (nyawa): 1. RJP dan AED dewasa, 2. Tersedak, 3. Perdarahan, 4. RJP anak dan bayi, 5. Tenggelam, 6. Posisi pemulihan.
Gelombang 2: nyeri dada, stroke, kejang, luka bakar, alergi berat, asma.
Gelombang 3: sisa kartu awam/remaja, lalu anak SD (anak-aman, anak-minta-tolong, anak-tidak-sadar, anak-tersedak).

## Naskah percontohan: RJP dan AED dewasa (Kartu 2, versi 0.1.0)
Seluruhnya dari teks kartu. Perkiraan 75 detik.

1. (Teks: "Tidak sadar? Tidak bernapas normal?") "Korban tidak merespons dan tidak bernapas normal? Napas megap-megap bukan napas normal. Ini henti jantung. Anda tidak perlu meraba nadi."
2. "Pastikan tempat aman. Tepuk kedua bahu, panggil keras."
3. "Tidak merespons? Telepon 119 dengan pengeras suara, dan suruh orang lain mengambil AED."
4. "Lihat dada dan wajah, paling lama sepuluh detik. Tidak bernapas, atau megap-megap? Mulai tekan dada."
5. "Korban telentang di alas keras. Pangkal telapak tangan di tengah dada, tangan lain di atasnya, jari mengunci."
6. "Lengan lurus, bahu tepat di atas dada. Tekan lima sampai enam sentimeter, seratus sampai seratus dua puluh kali per menit. Biarkan dada mengembang penuh." (Ritme 110 per menit sebagai ketukan di latar.)
7. "Terlatih? Setiap tiga puluh tekanan, beri dua napas. Tidak terlatih atau ragu? Cukup tekan terus. Bergantian dengan penolong lain tiap dua menit."
8. "Jangan menekan di perut atau ujung tulang dada. Jangan menunda tekan dada untuk mencari nadi. Jangan menyentuh korban saat AED menganalisis atau memberi kejutan."
9. Penutup: "Telepon 119, tekan kuat dan cepat di tengah dada, pakai AED secepatnya."

Catatan untuk Nathan: kalimat 7 dan 8 harus sama persis dengan kartu; periksa bila kartu berubah.

## Keputusan yang saya butuhkan dari Dave
1. Setuju hosting R2 + Worker (video tidak ikut paket aplikasi)?
2. Setuju urutan gelombang 1?
3. Setuju naskah percontohan di atas, untuk dibuat pertama?

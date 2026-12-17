# Tinjauan Nathan V2: seri 12 video 16:9 (2026-12-17)

Cakupan: 12 video di `Videos/v1-animasi/out/final/16x9` (01 sampai 12), dipasang sebagai "Video pelengkap" pada kartu yang sama. Kartu tetap sumber utama; video tidak boleh bertentangan dengan kartu.

## Cara memeriksa, dan batasnya
- Narasi: takarir `.srt` tiap video dibaca penuh dan dicocokkan dengan isi kartu (langkah, JANGAN, INGAT, sumber). Takarir diasumsikan sama dengan suara.
- Gambar: 8 bingkai merata per video dilihat pada lembar kontak (96 bingkai), bukan seluruh bingkai.
- **Tidak diperiksa:** suara itu sendiri (belum didengar), dan apakah suara benar-benar buatan komputer (diasumsikan, `voice: 'sintetis'`).
- Teknis: video 02 dan 03 memakai format 4:4:4 (`gbrp`) yang tidak bisa diputar di banyak ponsel dan berukuran 304 MB dan 217 MB. Keduanya di-encode ulang ke H.264 yuv420p 720p, diberi penanda warna BT.709, dan warnanya dicek mendekati sumber. Video 05 sampai 12 memakai berkas asli (sudah H.264 yuv420p, moov di depan). Takarir sudah menempel di video, jadi berkas `.srt` tidak dipasang.

## Hasil per video

| # | Kartu | Putusan | Catatan |
|---|-------|---------|---------|
| 01 | Aman dulu, panggil bantuan | **TAHAN** | Mengajarkan singkatan LINDUNGI (8 butir). Kartu memakai skrip 4 butir (apa, di mana, berapa korban, nomor telepon). Dua aturan berbeda untuk hal yang sama. |
| 02 | RJP dan AED dewasa | LOLOS | Sejalan dengan kartu v0.1.2. Tidak ada rangsang nyeri. 30:2 dan "tidak terlatih cukup tekan" kini diucapkan (menutup W1 tinjauan V1). Menggantikan video v6. |
| 03 | Tersedak | LOLOS | Sesuai kartu (5 tepuk, 5 hentak, bayi, ibu hamil, jangan mengorek). |
| 04 | Perdarahan dan syok | LOLOS | Sesuai kartu, termasuk torniket 5 sampai 7 cm, catat jam, benda menancap. |
| 05 | Balut dan bidai | LOLOS | Sesuai kartu, mitela ada di kartu. Cedera leher dan punggung: jangan dipindahkan. |
| 06 | Luka bakar | LOLOS | Sesuai kartu (air 20 menit, tutup longgar, JANGAN). Bahan kimia dan listrik tidak dibahas video; tidak bertentangan. |
| 07 | Nyeri dada | **TAHAN** | Berkata "jangan memberi obat sendiri" dan menyebut aspirin bila diarahkan 119 atau dokter. Kartu: bantu pakai obat angina milik korban dari dokternya; aspirin tidak disebut. Keduanya perlu satu aturan. |
| 08 | Stroke | LOLOS dengan catatan | Isi pokok sama (catat jam, 119 atau IGD, JANGAN). Tambahan di video yang tidak ada di kartu: hilang pendengaran mendadak, bingung mendadak, miringkan badan bila mengantuk atau muntah. Tidak bertentangan; sebaiknya kartu menyusul. |
| 09 | Cedera kepala | **TAHAN** | 195 detik. Sebagian besar teknik lepas helm oleh dua penolong yang tidak ada di kartu Cedera kepala (kartu Kecelakaan motor hanya berkata helm tetap terpasang kecuali menghalangi napas atau RJP). Ilustrasi helm berupa potongan dekat yang sulit dipahami. Ada kalimat "Jangan menarik korban menyamping" yang tidak jelas maksudnya. |
| 10 | Asma dan sesak napas | LOLOS | Sesuai kartu. Syarat 119 lebih ringkas dari kartu; tidak bertentangan. |
| 11 | Alergi berat | **TAHAN** | Menyuruh suntikan adrenalin kedua bila tidak membaik setelah 5 menit. Kartu hanya: bantu pakai miliknya, ikuti petunjuk petugas 119. Dosis kedua oleh orang awam adalah tindakan baru. |
| 12 | Gigitan dan sengatan | LOLOS dengan catatan | Sesuai kartu (cuci 15 menit, vaksin rabies, ular: diam, ke IGD, JANGAN). Tambahan: bidai tungkai yang digigit ular, jangan terlalu kencang. Tidak bertentangan dengan "jangan ikat dengan tali"; kartu belum menyebut bidai. |

## Syarat dan keputusan yang menunggu dr. David Ong
1. Pengesahan (`approved`) untuk video yang dipasang. Belum ada; build rilis gagal tanpa itu.
2. Untuk 01, 07, 09, 11: pilih satu jalur. (a) Kartu diubah mengikuti video, lalu melalui Nathan dan pengesahan ulang; (b) video dibuat ulang; (c) video tetap ditahan.
3. Konfirmasi bahwa suara memang buatan komputer (label "Suara buatan komputer" tampil di bawah pemutar).
4. Video 02 menggantikan v6 yang sudah disahkan 2026-11-15; pengesahan perlu diperbarui.

## Uji teknis
Build rilis, pemutaran, seek, dan mode offline diuji setelah video dipasang (lihat WORKLOG).

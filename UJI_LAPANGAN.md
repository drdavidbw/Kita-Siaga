# Kita Siaga: protokol uji lapangan (gerbang rilis)

Dua uji ini tidak bisa dilakukan Claude. Hasilnya dicatat dr. David di WORKLOG.md. Selama belum tercatat, rilis publik tetap ditahan.

## A. Uji ponsel nyata (pemandu RJP dan mode offline) — sekitar 20 menit

Perangkat: satu Android (Chrome) dan satu iPhone (Safari). Bila ada, tambah satu Android murah/lama.
Pakai alamat uji (pratinjau Workers Builds atau kitasiaga.org setelah deploy), bukan localhost.

### A1. Pasang dan offline
1. Buka alamat di Wi-Fi. Android: menu ⋮ → Instal aplikasi. iPhone: Bagikan → Tambah ke Layar Utama.
2. Buka aplikasi sekali sampai layar Darurat muncul. Tunggu 10 detik.
3. Nyalakan mode pesawat. Tutup aplikasi sepenuhnya, buka lagi dari ikon.
4. Harus berhasil: layar Darurat, "Roboh, tidak sadar", pemilih usia, pemandu, kartu di Belajar, tombol Telepon 119 (tel:).
5. Buka tautan kartu langsung (mis. alamat/k/tersedak) saat masih mode pesawat: kartu terbuka, bukan layar kosong.

### A2. Sinyal lemah (lie-fi)
1. Android: Chrome DevTools jarak jauh atau pengaturan jaringan "Slow 3G"; iPhone: Network Link Conditioner. Atau pindah ke tempat sinyal sangat lemah.
2. Buka aplikasi dari ikon. Layar Darurat harus muncul dalam sekitar 2 detik, tidak kosong.

### A3. Pemandu saat menelepon 119 (blocker B7)
Pada setiap ponsel, lakukan tiga skenario. Catat hasil: ketukan masih terdengar/terasa? hitungan masih jalan? layar mati sendiri?
1. Mulai pemandu (pilih Dewasa). Tekan Mulai. Tekan Telepon 119 (batalkan sebelum tersambung, atau pakai nomor uji teman), lalu kembali ke aplikasi. Apakah pemandu lanjut, berhenti, atau mengulang dari 1?
2. Mulai pemandu, kunci layar 30 detik, buka kunci. Apakah layar tetap menyala selama pemandu jalan (tanpa mengunci)? Apakah irama kembali normal setelah buka kunci?
3. Mulai pemandu, pindah ke aplikasi lain 20 detik, kembali.
4. Hitung irama: nyalakan stopwatch ponsel lain, hitung 60 ketukan. Harus sekitar 33 detik (110 per menit), kisaran sah 100–120.
5. Mode suara mati: getar tetap terasa?
6. Bila pemandu berhenti setelah panggilan: catat dan beri tahu Claude. Cara aman yang diajarkan: telepon dulu dengan pengeras suara, baru buka pemandu.

### A4. Pembaruan versi
1. Setelah deploy versi 1, buka aplikasi di ponsel. Deploy versi 2 (perubahan kecil).
2. Buka lagi dari ikon (online). Banner "Versi baru tersedia" harus muncul di layar selain Darurat. Tekan Perbarui: halaman memuat ulang ke versi baru. Di layar Darurat/pemandu banner tidak boleh muncul.

### Catat di WORKLOG
Model dan OS tiap ponsel, versi peramban, lulus/gagal tiap butir A1–A4, dan hal aneh (mis. pemandu terhenti setelah telepon).

## B. Uji lima orang awam — sekitar 15 menit per orang

Tujuan: apakah orang tanpa pelatihan bisa menolong dengan alat ini. Bukan menguji orangnya. Tidak ada data pribadi dicatat: pakai kode P1–P5, usia kira-kira, dan "pernah ikut pelatihan P3K: ya/tidak". Minta persetujuan lisan. Tidak ada foto atau rekaman wajah.

### Peserta
Lima orang dewasa awam (bukan tenaga kesehatan), campur usia dan ponsel. Dua orang yang belum pernah ikut pelatihan. Bila bisa, satu orang lansia dan satu remaja.

### Peralatan
Ponsel peserta (atau ponsel uji dengan aplikasi terpasang), manekin RJP atau bantal besar, timer, lembar catatan.

### Skenario (acak urutan, 1 skenario utama per orang + 2 pertanyaan cepat)
1. **Utama, semua peserta:** “Seseorang roboh di depan Anda dan tidak bangun. Gunakan aplikasi.” Jangan membantu. Catat: waktu sampai menekan Roboh, sampai memutuskan menelepon 119, sampai mulai menekan dada, apakah tombol atau teks bingung, apakah salah memilih usia atau jalur, apakah memakai pemandu.
2. **Cepat A (acak):** “Teman tersedak, tidak bisa bicara.” Buka kartu Tersedak lewat aplikasi. Catat apakah menemukan, dan apakah tahu 5 tepukan punggung dan 5 hentakan perut.
3. **Cepat B (acak):** “Anak 2 tahun di kolam, tidak bernapas.” Catat apakah menemukan jalur Bayi/Tenggelam dan paham “tekan 4 cm”.

### Yang diukur (catat tiap peserta)
- Berhasil tanpa dibantu: ya/tidak. Titik macet (kata tepat yang tidak dimengerti).
- Waktu ke mulai menekan dada (tujuan di bawah 60 detik dari membuka aplikasi).
- Irama dan kedalaman di manekin bila tersedia.
- Tiga pertanyaan penutup: “Bagian mana yang membingungkan?”, “Ada kata yang tidak Anda pahami?”, “Apakah Anda berani menolong setelah ini? (1 sampai 5)”.

### Kriteria lulus (usulan, dr. David boleh mengubah)
- Minimal 4 dari 5 mulai menekan dada tanpa dibantu dalam 90 detik.
- Tidak ada yang salah arah berbahaya (mis. memindahkan korban jatuh, memberi minum pada yang tidak sadar, berhenti karena tidak ada telepon).
- Setiap kata yang membingungkan oleh 2 orang atau lebih diganti di kartu.

### Setelah uji
Kirim catatan ke Claude (boleh foto lembar catatan tanpa nama). Claude merangkum temuan, mengusulkan perbaikan teks, dan Nathan meninjau perubahan sebelum dirilis.

## C. Uji anak (opsional, dengan guru)
Jalur Anak SD (kelas 4–6): satu kelas atau kelompok kecil, di bawah pengawasan guru dan dengan izin sekolah. Tidak ada nama atau data anak dikumpulkan. Catat hanya: kata yang tidak dimengerti dan kegiatan yang disukai.

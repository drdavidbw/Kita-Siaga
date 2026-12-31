# Nathan, tinjauan V4 (2026-12-31): video "13 Saat Gempa Datang" dan kartu Siaga bencana v0.2.0

Status: video DISAHKAN dr. David Ong 2026-12-31 (naskah, gambar, gerak, dan video jadi), dan ia meminta video dipasang di Kita Siaga dan ditayangkan. Tinjauan ini membandingkan narasi (.srt, 42 cue, 123 detik) dan 24 cuplikan gambar dengan teks kartu `siaga-bencana`. Audio tidak didengarkan. Suara: sintetis.

## Sesuai kartu
- Merunduk, berlindung di bawah meja kokoh, lindungi kepala dan leher, bertahan sampai guncangan berhenti; jauhi kaca dan lemari.
- Setelah guncangan berhenti: keluar dengan tenang lewat tangga, bukan lift, ke tempat terbuka (titik kumpul).
- Jangan kembali ke bangunan (video: bangunan yang rusak) dan jangan menyebarkan kabar yang belum jelas.

## Isi video yang tidak ada di kartu (temuan)
Kartu menulis gempa dalam dua langkah saja. Video menambah: di tempat tidur (lindungi kepala dengan bantal), di kursi roda (kunci roda, membungkuk, lindungi kepala), jangan berlari kecuali di lantai dasar dekat pintu dengan tempat terbuka di luar, di luar ruangan jauhi bangunan, pohon, kabel listrik, di kendaraan menepi dan jauhi jembatan, luka berat telepon 119, bau gas jangan menyalakan api atau listrik, di pantai segera ke tempat tinggi tanpa menunggu sirene, ikuti BMKG (kartu menyebut BPBD), waspadai gempa susulan, latih bersama keluarga.
- Ini panduan keselamatan bencana, bukan klaim medis, dan selaras dengan panduan umum BNPB/BMKG. Namun sumber naskah tidak tercantum di kartu.
- VIDEO_PLAN prinsip 1 (kartu sumber kebenaran) tidak terpenuhi penuh. Keputusan dr. David: video tetap ditayangkan.

## Catatan lain
- Logo di video dan kartu penutup adalah Siaga Bencana dengan alamat bencana.pantirapih.com, bukan Kita Siaga. Diterima sebagai bagian keluarga Siaga.
- Takarir WebVTT dari .srt (line 72%, di atas label adegan). Video di-encode ulang 720p yuv420p BT.709, 7,4 MB.

## Hasil
LULUS DENGAN CATATAN. Tindak lanjut yang disarankan (tidak menghalangi tayang):
1. Perluas langkah gempa di kartu `siaga-bencana` agar memuat isi tambahan video, dengan sumber BNPB/BMKG, lalu sahkan ulang kartu (versi naik; video tetap cocok bila `cardVersion` diperbarui).
2. Selaraskan BPBD (kartu) dan BMKG (video): BMKG untuk info gempa dan tsunami, BPBD untuk arahan evakuasi.

## Tambahan 2026-12-31 (siang): kartu v0.2.0 dan video tanpa alamat situs
- Atas instruksi dr. David, langkah gempa di kartu diperluas mengikuti isi video: tempat tidur dan kursi roda, kapan boleh keluar, di luar dan di kendaraan, setelah guncangan (tangga, 119, gas, gempa susulan), pantai, serta "Ikuti BMKG dan BPBD". Kartu naik ke v0.2.0, disahkan dr. David (instruksi chat 2026-12-31); `cardVersion` video ikut 0.2.0.
- Sumber ditambahkan: BNPB Buku Saku Tanggap Tangkas Tangguh 2019 (gempa hlm. 20–23, tsunami hlm. 24–28), BMKG "Antisipasi Gempa Bumi", Great ShakeOut "Drop, Cover, and Hold On" (kursi roda: Lock, Cover, Hold On).
- Perbedaan sumber yang dicatat: BNPB menyarankan tetap di dalam mobil setelah menepi, BMKG menyarankan keluar dan menjauhi mobil. Kartu dan video hanya menulis "menepi, berhenti, jauhi jembatan" (sesuai BNPB) dan tidak mengambil sikap soal turun dari kendaraan.
- Kursi roda tidak dibahas BNPB; sumbernya ShakeOut (pedoman internasional, peringkat 3).
- Alamat bencana.pantirapih.com dihapus dari kartu penutup video (master 16:9, 9:16, dan versi aplikasi). Logo Siaga Bencana tetap.
- Temuan 1 dan 2 di atas: SELESAI. Hasil akhir: LULUS.
- Kartu dipecah (instruksi dr. David): Gempa bumi v0.3.0 hanya berisi gempa; banjir, erupsi, kebakaran, tas siaga, dan peran warga pindah ke kartu baru `banjir-erupsi-kebakaran` dengan teks asli kartu Siaga bencana v0.1.0 (ditinjau Nathan R3 2026-11-14). Video tetap cocok dengan kartu Gempa bumi.

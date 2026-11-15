// Kartu jalur Anak SD (kelas 4–6), Penolong Cilik. Semua draf sampai dr. David mengesahkan.
// Tidak ada data anak yang dikumpulkan. Lencana hanya tersimpan di perangkat ini.
const HBK = (loc) => ({ ref: 'hb-anak-2026', loc });
const AHA = (loc) => ({ ref: 'aha-2025', loc });
const IFRC = (loc) => ({ ref: 'ifrc-2025', loc });
const NEW = { nathan: { round: 'R2', date: '2026-11-14' }, version: '0.1.0', status: 'terbit', signoff: { by: 'dr. David Ong', date: '2026-11-14' }, reviewed: '2026-11-14', tracks: ['anak'], track: 'anak' };

export const cards = [
  {
    ...NEW, id: 'anak-aman', no: 101, title: 'Aman dulu!',
    sources: [HBK('hlm. 4–5')],
    intro: 'Penolong Cilik selalu menjaga dirinya aman dulu sebelum menolong. Kalau kamu celaka, kamu tidak bisa menolong orang lain. [1]',
    steps: [
      { t: 'Berhenti dan lihat', d: 'Lihat sekelilingmu. Ada api, listrik, jalan raya, air deras, atau hewan galak?' },
      { t: 'Kalau bahaya, jangan dekati', d: 'Jangan mendekat. Menjauhlah ke tempat aman dan cari orang dewasa.' },
      { t: 'Kalau aman, baru dekati', d: 'Dekati pelan-pelan dan lihat apa yang terjadi.' },
    ],
    jangan: ['Mendekati orang di jalan raya, dekat api, atau dekat kabel listrik.', 'Masuk ke air untuk menolong teman. Teriak minta tolong dan lempar benda yang mengapung.'],
    ingat: 'Aman dulu! Kalau bahaya, menjauh dan cari orang dewasa.',
  },
  {
    ...NEW, id: 'anak-minta-tolong', no: 102, title: 'Minta tolong dan telepon 119',
    sources: [HBK('hlm. 6–7'), AHA('Bagian 12, pendidikan: anak usia sekitar 4–7 tahun dapat menelepon layanan darurat (S742–S743)')],
    intro: 'Orang dewasa perlu tahu secepatnya kalau ada yang celaka. Kamu bisa berteriak dan menelepon 119. [1][2]',
    steps: [
      { t: 'Teriak minta tolong', d: 'Teriak keras: “Tolong! Ada yang pingsan!” Cari guru, orang tua, atau orang dewasa terdekat.' },
      { t: 'Telepon 119', d: 'Kalau ada telepon dan tidak ada orang dewasa, tekan 119. Itu gratis.' },
      { t: 'Bilang dengan jelas', d: 'Sebutkan: aku di mana (nama tempat, jalan), apa yang terjadi, dan berapa orang yang celaka.' },
      { t: 'Jangan tutup duluan', d: 'Tunggu sampai petugas bilang boleh ditutup. Jawab pertanyaan petugas.' },
    ],
    jangan: ['Menelepon 119 untuk bercanda. Itu bisa membuat orang lain yang butuh tidak tertolong.'],
    ingat: 'Teriak “Tolong!”, telepon 119, bilang di mana dan apa yang terjadi.',
  },
  {
    ...NEW, id: 'anak-tidak-sadar', no: 103, title: 'Teman atau orang tidak bangun',
    sources: [HBK('hlm. 8–9'), AHA('Bagian 7: BHD dewasa, penolong awam (S463); Bagian 12, pendidikan (S742–S743)')],
    intro: 'Kalau ada orang yang tidak bangun saat dipanggil, jangan panik. Tugas utama kamu: cari orang dewasa dan telepon 119. [1][2]',
    steps: [
      { t: 'Aman dulu', d: 'Pastikan tempatnya aman untukmu.' },
      { t: 'Panggil dan tepuk bahu', d: 'Panggil namanya dan tepuk bahunya pelan. Kalau tidak bangun, itu darurat.' },
      { t: 'Teriak minta tolong', d: 'Teriak “Tolong!” dan suruh orang dewasa menelepon 119. Kalau sendirian dan ada telepon, telepon 119 sendiri.' },
      { t: 'Ambil alat kalau diminta', d: 'Bantu ambilkan alat kejut jantung (AED) bila orang dewasa memintamu.' },
      { t: 'Tunggu dan tunjukkan jalan', d: 'Tunggu di dekat orang itu, tunjukkan jalan ke petugas yang datang.' },
    ],
    extra: 'Tekan dada orang tidak sadar paling baik dilakukan oleh orang dewasa atau remaja yang sudah dilatih. Anak kecil boleh belajar sebagai latihan bersama guru.',
    jangan: ['Mengguncang orang itu keras-keras.', 'Memberi makan atau minum.'],
    ingat: 'Tidak bangun? Teriak minta tolong, telepon 119, tunjukkan jalan ke petugas.',
  },
  {
    ...NEW, id: 'anak-tersedak', no: 104, title: 'Teman tersedak',
    sources: [HBK('hlm. 10–11'), AHA('Bagian 6: sumbatan jalan napas pada anak (S431)')],
    intro: 'Tersedak itu saat makanan atau benda menyumbat tenggorokan. Orang yang masih bisa batuk keras biasanya bisa mengeluarkannya sendiri. [1][2]',
    steps: [
      { t: 'Lihat tandanya', d: 'Dia memegang leher, tidak bisa bicara, tidak bisa batuk, atau mukanya membiru.' },
      { t: 'Teriak minta tolong', d: 'Teriak “Tolong!” supaya orang dewasa datang. Suruh seseorang telepon 119.' },
      { t: 'Kalau masih batuk keras', d: 'Suruh terus batuk. Jangan dipukul dan jangan diberi minum.' },
      { t: 'Kalau tidak bisa batuk atau bicara', d: 'Orang dewasa atau yang sudah dilatih menolong dengan pukulan punggung dan tekanan perut. Kamu cukup terus panggil bantuan.' },
    ],
    jangan: ['Memberi air minum pada yang tersedak.', 'Memasukkan jari ke mulutnya.'],
    ingat: 'Tidak bisa batuk atau bicara? Teriak minta tolong, cari orang dewasa, telepon 119.',
  },
  {
    ...NEW, id: 'anak-luka-kecil', nathan: { round: 'R3', date: '2026-11-14' }, no: 105, title: 'Luka kecil dan cedera ringan',
    sources: [HBK('hlm. 11–14'), IFRC('hlm. 275 (luka lecet), 288 (luka bakar), 256 (perdarahan berat), 354 (mimisan), 312 (benjol), 301 (keseleo), 326 dan 340 (sengatan dan gigitan)'), { ref: 'kemenkes-rabies-2019', loc: 'hlm. 6 (sabun membunuh virus), hlm. 17–18 (cuci luka dengan sabun di bawah air mengalir ±15 menit, tanpa alat; lalu antiseptik povidon iodin atau alkohol 70%; segera ke puskesmas atau rumah sakit Rabies Center)' }],
    intro: 'Kamu boleh menolong luka kecil setelah memberitahu orang dewasa. Pakai sarung tangan atau cuci tangan dulu. [1][2]',
    table: { head: ['Kejadian', 'Yang kamu lakukan'], rows: [
      ['Lecet atau luka kecil', 'Bilas dengan air bersih mengalir, tutup dengan plester atau kasa bersih'],
      ['Luka berdarah', 'Tekan dengan kain bersih dan minta orang dewasa datang'],
      ['Mimisan', 'Duduk, badan sedikit condong ke depan, jepit bagian lunak hidung 10 menit'],
      ['Kena air panas atau api', 'Alirkan air bersih dingin selama 20 menit dan beritahu orang dewasa'],
      ['Benjol di kepala', 'Kompres dingin dibungkus kain dan beritahu guru atau orang tua. Kepala benjol harus dilihat orang dewasa'],
      ['Keseleo', 'Istirahat, kompres dingin dibungkus kain, beritahu orang dewasa'],
      ['Disengat lebah', 'Beritahu orang dewasa. Kompres dingin. Kalau sesak atau bengkak di wajah: telepon 119'],
      ['Digigit anjing atau kucing', 'Cuci luka dengan air dan sabun mengalir yang lama, lalu segera beritahu orang dewasa agar dibawa ke puskesmas atau rumah sakit. [3]'],
    ] },
    jangan: ['Memberi obat atau salep tanpa izin orang dewasa.', 'Mengoles odol, kecap, atau mentega pada luka bakar.', 'Menolong luka besar sendirian. Panggil orang dewasa.'],
    ingat: 'Luka kecil: bilas dan tutup. Luka besar atau bingung: panggil orang dewasa.',
  },
  {
    ...NEW, id: 'anak-bencana', no: 106, title: 'Gempa dan bencana',
    sources: [HBK('hlm. 15–16')],
    intro: 'Saat gempa, selamatkan dirimu dulu. Ikuti perintah guru dan orang dewasa. [1]',
    steps: [
      { t: 'Merunduk, berlindung, berpegangan', d: 'Merunduk di bawah meja yang kuat, lindungi kepala dan leher dengan tangan, dan pegang kaki meja sampai guncangan berhenti.' },
      { t: 'Jauhi kaca dan lemari', d: 'Menjauh dari jendela, kaca, dan lemari yang bisa jatuh.' },
      { t: 'Keluar dengan tertib', d: 'Setelah guncangan berhenti, keluar bersama guru, jalan cepat tapi tidak berlari, dan jangan memakai lift.' },
      { t: 'Kumpul di titik aman', d: 'Berkumpul di lapangan terbuka. Lapor ke guru bahwa kamu selamat.' },
    ],
    jangan: ['Kembali ke kelas untuk mengambil tas atau barang.', 'Berlari dan berdesakan.'],
    ingat: 'Merunduk, berlindung, berpegangan. Lalu keluar bersama guru ke lapangan.',
  },
  {
    ...NEW, id: 'anak-lencana', no: 107, title: 'Lencana Penolong Cilik', kind: 'siapkan', storeKey: 'lencana',
    sources: [HBK('buku kegiatan anak, halaman lencana')],
    intro: 'Centang kegiatan yang sudah kamu pelajari. Centangan hanya tersimpan di perangkat ini. Tidak ada nama atau data kamu yang dikirim ke mana pun. [1]',
    checklist: ['Aku tahu nomor 119', 'Aku bisa teriak minta tolong', 'Aku tahu cara menjaga diri aman dulu', 'Aku tahu apa yang dilakukan kalau ada yang tidak bangun', 'Aku tahu cara menolong luka kecil', 'Aku tahu apa yang dilakukan saat gempa'],
    jangan: [],
    ingat: 'Penolong Cilik: aman dulu, teriak minta tolong, telepon 119.',
  },
];

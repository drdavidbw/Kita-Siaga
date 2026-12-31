// Urutan dan pengelompokan daftar Belajar (Awam dan Remaja). Nomor tampil = urutan di daftar, per jalur.
// PENTING: rujukan "Kartu N" di dalam isi kartu menunjuk nomor kartu 1, 2, 3, 5, 7. Jangan geser posisi
// 1 (aman-panggil-119), 2 (rjp-aed-dewasa), 3 (rjp-anak-bayi), 5 (perdarahan), 7 (evakuasi-transportasi).
// Kartu khusus Awam (nyeri-dada, stroke, triase-bencana) otomatis dilewati di jalur Remaja.
export const lessonOrder = [
  { group: 'Dasar dan henti jantung', ids: ['aman-panggil-119', 'rjp-aed-dewasa', 'rjp-anak-bayi', 'tersedak'] },
  { group: 'Perdarahan dan cedera', ids: ['perdarahan', 'balut-bidai', 'evakuasi-transportasi', 'cedera-kepala', 'kecelakaan-motor', 'luka-bakar', 'mimisan'] },
  { group: 'Tidak sadar dan sakit mendadak', ids: ['posisi-pemulihan', 'pingsan', 'kejang', 'asma', 'alergi-berat', 'gula-darah-rendah', 'nyeri-dada', 'stroke'] },
  { group: 'Lingkungan dan keracunan', ids: ['tenggelam', 'kepanasan', 'kedinginan', 'gigitan-sengatan', 'keracunan'] },
  { group: 'Bencana dan dukungan', ids: ['siaga-bencana', 'banjir-erupsi-kebakaran', 'triase-bencana', 'dukungan-psikologis'] },
];

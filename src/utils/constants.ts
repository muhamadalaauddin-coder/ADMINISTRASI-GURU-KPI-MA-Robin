import { KpiArea, ModuleDefinition } from '../types';

export const MADRASAH_INFO = {
  name: 'MA RAUDLATUT THOLIBIN',
  subName: 'PAKIS - TAYU - PATI',
  tagline: 'Administrasi Guru & Sistem Key Performance Indicator (KPI)',
  logoUrl: '/public/assets/aistudio/WhatsApp_Image_2026-04-24_at_10.54.34_065ee91c.jpeg',
  address: 'Jl. Pakis - Tayu Km. 03 Pakis, Kec. Tayu, Kab. Pati, Jawa Tengah',
  builder: 'Muhamad Alaa Uddin, M.Pd',
  defaultAdminUsername: 'admin',
  defaultAdminPassword: '12345678',
};

export const MODULES: ModuleDefinition[] = [
  {
    key: 'CPTP',
    name: 'CP dan TP',
    sheet: 'Sheet1',
    title: 'Output Capaian Pembelajaran & Tujuan Pembelajaran',
    description: 'Pemetaan capaian dan perumusan alur tujuan pembelajaran per fase/kelas.',
    fields: ['Guru', 'Mata Pelajaran', 'Kelas', 'Semester', 'File/Link', 'Upload'],
  },
  {
    key: 'ProtaPromes',
    name: 'Prota dan Promes',
    sheet: 'Sheet2',
    title: 'Output Program Tahunan & Program Semester',
    description: 'Rincian alokasi waktu jam tatap muka dan distribusi materi per semester.',
    fields: ['Guru', 'Mata Pelajaran', 'Kelas', 'Semester', 'File/Link', 'Upload'],
  },
  {
    key: 'RPP',
    name: 'RPP / Modul Ajar',
    sheet: 'Sheet3',
    title: 'Output Rencana Pelaksanaan Pembelajaran & Modul Ajar',
    description: 'Rencana skenario pembelajaran, kegiatan inti, diferensiasi, dan asesmen.',
    fields: ['Guru', 'Mata Pelajaran', 'Tujuan Pembelajaran', 'Kelas', 'Semester', 'File/Link', 'Upload'],
  },
  {
    key: 'BankSoal',
    name: 'Bank Soal & Kisi-Kisi',
    sheet: 'Sheet4',
    title: 'Output Bank Soal dan Kisi-Kisi Evaluasi',
    description: 'Naskah soal formatif/sumatif, kisi-kisi soal, dan rubrik pedoman penskoran.',
    fields: ['Guru', 'Mata Pelajaran', 'Tujuan Pembelajaran', 'Kelas', 'Semester', 'File/Link', 'Upload'],
  },
  {
    key: 'Media',
    name: 'Media Pembelajaran',
    sheet: 'Sheet5',
    title: 'Output Media dan Alat Peraga Pembelajaran',
    description: 'Media presentasi, video pembelajaran, alat peraga visual, dan LKPD digital.',
    fields: ['Guru', 'Mata Pelajaran', 'Tujuan Pembelajaran', 'Kelas', 'Semester', 'File/Link', 'Upload'],
  },
  {
    key: 'SuratTugas',
    name: 'Surat Tugas',
    sheet: 'Sheet6',
    title: 'Output Surat Tugas Kegiatan Dinas & Madrasah',
    description: 'Dokumen penugasan pelatihan, workshop, MGMP, dan kepanitiaan madrasah.',
    fields: ['Nama Surat', 'Tanggal', 'Deskripsi', 'File/Link', 'Upload'],
  },
  {
    key: 'Sertifikat',
    name: 'Sertifikat',
    sheet: 'Sheet7',
    title: 'Output Sertifikat Pelatihan & Pengembangan Diri',
    description: 'Bukti fisik sertifikat webinar, bimtek, workshop, dan diklat peningkatan kompetensi.',
    fields: ['Nama Sertifikat', 'Tanggal', 'Deskripsi', 'File/Link', 'Upload'],
  },
  {
    key: 'Absensi',
    name: 'Absensi Siswa',
    sheet: 'Sheet8',
    title: 'Output Rekapitulasi Presensi & Kehadiran Siswa',
    description: 'Catatan presensi harian mengajar kelas dan ketidakhadiran siswa.',
    fields: ['Nama Murid', 'Kelas', 'Jurusan', 'Keterangan'],
  },
  {
    key: 'Nilai',
    name: 'Nilai & Asesmen',
    sheet: 'Sheet9',
    title: 'Output Rekapitulasi Nilai & Evaluasi Belajar',
    description: 'Daftar nilai tugas, asesmen formatif, asesmen sumatif, dan nilai akhir rapor.',
    fields: ['Guru', 'Mapel', 'Tujuan', 'Kelas', 'Semester', 'File/Link', 'Upload'],
  },
];

export const KPI_AREAS: KpiArea[] = [
  { name: 'Administrasi Pembelajaran', weight: 15, description: 'Kelengkapan dan kesiapan perangkat ajar CP, TP, RPP, Prota, Promes.' },
  { name: 'Pelaksanaan Pembelajaran', weight: 25, description: 'Penguasaan materi, metode interaktif, diferensiasi, dan ketepatan waktu jam mengajar.' },
  { name: 'Pengelolaan Kelas', weight: 15, description: 'Disiplin kelas, kebersihan, kenyamanan suasana belajar, dan presensi siswa.' },
  { name: 'Evaluasi dan Tindak Lanjut', weight: 15, description: 'Ketepatan asesmen, bank soal berbobot, program remedial, dan pengayaan.' },
  { name: 'Hubungan Guru dan Orang Tua', weight: 10, description: 'Komunikasi proaktif, laporan perkembangan siswa ke wali murid, buku penghubung.' },
  { name: 'Pengembangan Diri Guru', weight: 10, description: 'Partisipasi diklat, webinar, MGMP, karya inovatif, dan sertifikat pelatihan.' },
  { name: 'Kedisiplinan dan Etika', weight: 10, description: 'Kehadiran tepat waktu, keteladanan akhlak, pakaian dinas rapi, dan komitmen madrasah.' },
];

export const KPI_INSTRUMENTS: string[] = [
  'Lembar Pemeriksaan (Checklist) Kelengkapan Perangkat Ajar',
  'Jurnal Rekapitulasi Nilai & Evaluasi Belajar',
  'Lembar Angket/Survei Kepuasan Siswa',
  'Karya Guru',
  'Jurnal Mengajar Kelas (Guru) & Absensi Siswa',
  'Format Dokumen Program Remedial & Pengayaan',
  'WA/Group WA Komunikasi dengan Orang Tua / Buku Penghubung',
  'Sertifikat & Pelatihan Guru',
  'Buku Presensi Khusus & Catatan Guru Piket',
  'Master Scoring Sheet KPI Guru',
  'Lembar Catatan Umpan Balik (Coaching Form)',
];

export const KELAS_OPTIONS = [
  'X (Fase E) - 1',
  'X (Fase E) - 2',
  'XI (Fase F) - IPA',
  'XI (Fase F) - IPS',
  'XI (Fase F) - Keagamaan',
  'XII (Fase F) - IPA',
  'XII (Fase F) - IPS',
  'XII (Fase F) - Keagamaan',
];

export const JURUSAN_OPTIONS = ['MIPA / Saintek', 'IPS / Soshum', 'Keagamaan'];

export const TAHUN_AJARAN_OPTIONS = ['2024/2025', '2025/2026', '2026/2027'];

export const SEMESTER_OPTIONS = ['Semester Ganjil', 'Semester Genap'];

export const MAPEL_OPTIONS = [
  'Al-Qur\'an Hadits',
  'Akidah Akhlak',
  'Fikih',
  'Sejarah Kebudayaan Islam (SKI)',
  'Bahasa Arab',
  'Bahasa Indonesia',
  'Bahasa Inggris',
  'Matematika',
  'Fisika',
  'Kimia',
  'Biologi',
  'Ekonomi',
  'Sosiologi',
  'Geografi',
  'Sejarah Indonesia',
  'Pendidikan Pancasila / PKn',
  'PJOK',
  'Seni Budaya',
  'Informatika',
  'Bimbingan Konseling (BK)',
];

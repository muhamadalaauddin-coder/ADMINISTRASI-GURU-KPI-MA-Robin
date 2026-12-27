import {
  ActivityLog,
  AppSettings,
  AuthSession,
  CoachingItem,
  EvidenceKPI,
  GuruUser,
  KpiPredicate,
  ModuleKey,
  ModuleRecord,
  PenilaianKPI,
  RankingItem,
  RewardItem,
} from '../types';
import { KPI_AREAS, KPI_INSTRUMENTS, MADRASAH_INFO } from './constants';
import { generateId, hashPassword } from './crypto';

const STORAGE_KEYS = {
  GURUS: 'marobin_gurus',
  ADMIN: 'marobin_admin',
  MODULES: 'marobin_modules',
  EVIDENCE: 'marobin_evidence',
  PENILAIAN: 'marobin_penilaian',
  REWARDS: 'marobin_rewards',
  COACHINGS: 'marobin_coachings',
  LOGS: 'marobin_logs',
  SETTINGS: 'marobin_settings',
  SESSION: 'marobin_session',
};

// Seed data inisialisasi awal
export async function initializeStorage(): Promise<void> {
  // Cek admin
  if (!localStorage.getItem(STORAGE_KEYS.ADMIN)) {
    const defaultAdminHash = await hashPassword(MADRASAH_INFO.defaultAdminPassword);
    localStorage.setItem(
      STORAGE_KEYS.ADMIN,
      JSON.stringify({
        id: 'admin_root',
        username: MADRASAH_INFO.defaultAdminUsername,
        passwordHash: defaultAdminHash,
        nama: 'Administrator Madrasah',
      })
    );
  }

  // Cek Guru
  if (!localStorage.getItem(STORAGE_KEYS.GURUS)) {
    const defaultPasswordHash = await hashPassword('12345678');
    const seedGurus: GuruUser[] = [
      {
        id: 'guru_1',
        namaGuru: 'Drs. H. Ahmad Fauzi, M.Pd.',
        nip: '197508122005011003',
        mataPelajaran: 'Al-Qur\'an Hadits',
        username: 'ahmadfauzi',
        passwordHash: defaultPasswordHash,
        pinAkses: '1003',
        status: 'Aktif',
        mustChangePassword: false,
        registeredAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      },
      {
        id: 'guru_2',
        namaGuru: 'Siti Nurul Hidayah, S.Pd.I.',
        nip: '198403152010012008',
        mataPelajaran: 'Fikih',
        username: 'sitinurul',
        passwordHash: defaultPasswordHash,
        pinAkses: '2008',
        status: 'Aktif',
        mustChangePassword: false,
        registeredAt: new Date(Date.now() - 25 * 86400000).toISOString(),
      },
      {
        id: 'guru_3',
        namaGuru: 'M. Ridwan Hakim, S.Pd.',
        nip: '199207202022031005',
        mataPelajaran: 'Matematika',
        username: 'ridwanhakim',
        passwordHash: defaultPasswordHash,
        pinAkses: '1005',
        status: 'Aktif',
        mustChangePassword: false,
        registeredAt: new Date(Date.now() - 20 * 86400000).toISOString(),
      },
      {
        id: 'guru_4',
        namaGuru: 'Zulfa Zakiyah, S.Pd.',
        nip: '199611042024012009',
        mataPelajaran: 'Bahasa Arab',
        username: 'zulfazakiyah',
        passwordHash: defaultPasswordHash,
        pinAkses: '2009',
        status: 'Pending', // Untuk demonstrasi approval admin
        mustChangePassword: false,
        registeredAt: new Date().toISOString(),
      },
    ];
    localStorage.setItem(STORAGE_KEYS.GURUS, JSON.stringify(seedGurus));
  }

  // Cek Settings
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    const defaultSettings: AppSettings = {
      gasWebAppUrl: '',
      activeTahunAjaran: '2025/2026',
      activeSemester: 'Semester Ganjil',
      namaMadrasah: MADRASAH_INFO.name,
      alamatMadrasah: MADRASAH_INFO.address,
      kepalaMadrasah: 'H. Moh. Nashihudin, S.Ag., M.S.I.',
      nipKepala: '197105151998031002',
    };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(defaultSettings));
  }

  // Seed sample module data if empty
  if (!localStorage.getItem(STORAGE_KEYS.MODULES)) {
    const seedModules: ModuleRecord[] = [
      {
        id: generateId('mod'),
        moduleKey: 'CPTP',
        timestamp: new Date(Date.now() - 14 * 86400000).toISOString(),
        tahunAjaran: '2025/2026',
        periode: 'Semester Ganjil',
        guru: 'Drs. H. Ahmad Fauzi, M.Pd.',
        data: {
          Guru: 'Drs. H. Ahmad Fauzi, M.Pd.',
          'Mata Pelajaran': 'Al-Qur\'an Hadits',
          Kelas: 'X (Fase E) - 1',
          Semester: 'Semester Ganjil',
          'File/Link': 'https://drive.google.com/file/d/sample-cptp-quran/view',
          Upload: '',
        },
      },
      {
        id: generateId('mod'),
        moduleKey: 'RPP',
        timestamp: new Date(Date.now() - 10 * 86400000).toISOString(),
        tahunAjaran: '2025/2026',
        periode: 'Semester Ganjil',
        guru: 'Drs. H. Ahmad Fauzi, M.Pd.',
        data: {
          Guru: 'Drs. H. Ahmad Fauzi, M.Pd.',
          'Mata Pelajaran': 'Al-Qur\'an Hadits',
          'Tujuan Pembelajaran': 'Menganalisis hukum tajwid mad lazim mukhaffaf dan musyaqqal kalimi.',
          Kelas: 'X (Fase E) - 1',
          Semester: 'Semester Ganjil',
          'File/Link': 'https://drive.google.com/file/d/sample-rpp-fauzi/view',
          Upload: '',
        },
      },
      {
        id: generateId('mod'),
        moduleKey: 'Sertifikat',
        timestamp: new Date(Date.now() - 8 * 86400000).toISOString(),
        tahunAjaran: '2025/2026',
        periode: 'Semester Ganjil',
        guru: 'Siti Nurul Hidayah, S.Pd.I.',
        data: {
          'Nama Surat/Sertifikat': 'Sertifikat Pelatihan Kurikulum Berbasis Cinta Madrasah 2025',
          Tanggal: '2025-08-15',
          Deskripsi: 'Bimtek Peningkatan Kompetensi Guru Fikih MA se-Kabupaten Pati (32 JP)',
          'File/Link': 'https://drive.google.com/file/d/sample-sertifikat-nurul/view',
          Upload: '',
        },
      },
    ];
    localStorage.setItem(STORAGE_KEYS.MODULES, JSON.stringify(seedModules));
  }

  // Seed sample evidence if empty
  if (!localStorage.getItem(STORAGE_KEYS.EVIDENCE)) {
    const seedEvidence: EvidenceKPI[] = [
      {
        id: generateId('ev'),
        timestamp: new Date(Date.now() - 12 * 86400000).toISOString(),
        periode: 'Semester Ganjil',
        tahunAjaran: '2025/2026',
        guru: 'Drs. H. Ahmad Fauzi, M.Pd.',
        instrumen: KPI_INSTRUMENTS[0],
        areaKPI: 'Administrasi Pembelajaran',
        deskripsi: 'Perangkat Ajar Lengkap CP, TP, ATP, RPP dan Modul Ajar Tahun Pelajaran 2025/2026',
        uploadUrl: 'https://drive.google.com/drive/folders/sample-perangkat-ajar',
        statusVerifikasi: 'TERVERIFIKASI',
        catatanVerifikator: 'Sangat lengkap dan telah diselaraskan dengan capaian pembelajaran terbaru.',
        verifiedAt: new Date(Date.now() - 11 * 86400000).toISOString(),
      },
      {
        id: generateId('ev'),
        timestamp: new Date(Date.now() - 9 * 86400000).toISOString(),
        periode: 'Semester Ganjil',
        tahunAjaran: '2025/2026',
        guru: 'Drs. H. Ahmad Fauzi, M.Pd.',
        instrumen: KPI_INSTRUMENTS[1],
        areaKPI: 'Evaluasi dan Tindak Lanjut',
        deskripsi: 'Jurnal rekapitulasi asesmen formatif dan sumatif 1 & 2 kelas X',
        uploadUrl: 'https://drive.google.com/file/d/sample-rekap-nilai',
        statusVerifikasi: 'TERVERIFIKASI',
        catatanVerifikator: 'Analisis butir soal terlampir rapi.',
        verifiedAt: new Date(Date.now() - 7 * 86400000).toISOString(),
      },
      {
        id: generateId('ev'),
        timestamp: new Date(Date.now() - 5 * 86400000).toISOString(),
        periode: 'Semester Ganjil',
        tahunAjaran: '2025/2026',
        guru: 'Siti Nurul Hidayah, S.Pd.I.',
        instrumen: KPI_INSTRUMENTS[0],
        areaKPI: 'Administrasi Pembelajaran',
        deskripsi: 'Modul ajar Fikih Ibadah Semester Ganjil',
        uploadUrl: 'https://drive.google.com/file/d/sample-modul-nurul',
        statusVerifikasi: 'TERVERIFIKASI',
        catatanVerifikator: 'Lengkap dan siap disupervisi.',
        verifiedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
      },
      {
        id: generateId('ev'),
        timestamp: new Date(Date.now() - 2 * 86400000).toISOString(),
        periode: 'Semester Ganjil',
        tahunAjaran: '2025/2026',
        guru: 'M. Ridwan Hakim, S.Pd.',
        instrumen: KPI_INSTRUMENTS[4],
        areaKPI: 'Pengelolaan Kelas',
        deskripsi: 'Jurnal mengajar kelas XI dan rekap absensi harian matematika',
        uploadUrl: 'https://drive.google.com/file/d/sample-jurnal-ridwan',
        statusVerifikasi: 'BELUM DIVERIFIKASI',
        catatanVerifikator: '',
      },
    ];
    localStorage.setItem(STORAGE_KEYS.EVIDENCE, JSON.stringify(seedEvidence));
  }

  // Seed sample assessment
  if (!localStorage.getItem(STORAGE_KEYS.PENILAIAN)) {
    const seedAssessments: PenilaianKPI[] = [
      {
        id: generateId('kpi'),
        timestamp: new Date(Date.now() - 6 * 86400000).toISOString(),
        periode: 'Semester Ganjil',
        tahunAjaran: '2025/2026',
        guru: 'Drs. H. Ahmad Fauzi, M.Pd.',
        scores: {
          'Administrasi Pembelajaran': 5,
          'Pelaksanaan Pembelajaran': 5,
          'Pengelolaan Kelas': 4,
          'Evaluasi dan Tindak Lanjut': 4,
          'Hubungan Guru dan Orang Tua': 5,
          'Pengembangan Diri Guru': 4,
          'Kedisiplinan dan Etika': 5,
        },
        notes: {
          'Pelaksanaan Pembelajaran': 'Penyampaian materi sangat interaktif dan memotivasi siswa.',
          'Administrasi Pembelajaran': 'Perangkat tersusun sangat rapi dan tepat waktu.',
        },
        nilaiKPI: 93.5,
        predikat: 'Istimewa',
        kelengkapanEvidence: 82,
        status: 'TERVERIFIKASI',
      },
      {
        id: generateId('kpi'),
        timestamp: new Date(Date.now() - 4 * 86400000).toISOString(),
        periode: 'Semester Ganjil',
        tahunAjaran: '2025/2026',
        guru: 'Siti Nurul Hidayah, S.Pd.I.',
        scores: {
          'Administrasi Pembelajaran': 4,
          'Pelaksanaan Pembelajaran': 4,
          'Pengelolaan Kelas': 4,
          'Evaluasi dan Tindak Lanjut': 4,
          'Hubungan Guru dan Orang Tua': 4,
          'Pengembangan Diri Guru': 5,
          'Kedisiplinan dan Etika': 4,
        },
        nilaiKPI: 82.0,
        predikat: 'Sangat Baik',
        kelengkapanEvidence: 64,
        status: 'TERVERIFIKASI',
      },
    ];
    localStorage.setItem(STORAGE_KEYS.PENILAIAN, JSON.stringify(seedAssessments));
  }

  // Seed sample reward & coaching
  if (!localStorage.getItem(STORAGE_KEYS.REWARDS)) {
    const seedRewards: RewardItem[] = [
      {
        id: generateId('rew'),
        timestamp: new Date(Date.now() - 5 * 86400000).toISOString(),
        periode: 'Semester Ganjil',
        tahunAjaran: '2025/2026',
        guru: 'Drs. H. Ahmad Fauzi, M.Pd.',
        kategoriReward: 'Guru Teladan Administrasi & Disiplin',
        bentukReward: 'Piagam Penghargaan Kepala Madrasah & Apresiasi Kinerja',
        keterangan: 'Peringkat 1 capaian KPI dan kepatuhan pengunggahan modul ajar',
        status: 'Ditetapkan',
      },
    ];
    localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(seedRewards));
  }

  if (!localStorage.getItem(STORAGE_KEYS.COACHINGS)) {
    const seedCoachings: CoachingItem[] = [
      {
        id: generateId('coach'),
        timestamp: new Date(Date.now() - 3 * 86400000).toISOString(),
        periode: 'Semester Ganjil',
        tahunAjaran: '2025/2026',
        guru: 'M. Ridwan Hakim, S.Pd.',
        areaPembinaan: 'Evaluasi dan Tindak Lanjut',
        catatan: 'Penguatan instrumen kisi-kisi dan analisis butir soal higher-order thinking (HOTS).',
        rencanaTindakLanjut: 'Mengikuti workshop pembuatan soal berbasis literasi numerasi madrasah.',
        targetTanggal: '2026-01-30',
        status: 'Berjalan',
      },
    ];
    localStorage.setItem(STORAGE_KEYS.COACHINGS, JSON.stringify(seedCoachings));
  }

  // Initial Log
  if (!localStorage.getItem(STORAGE_KEYS.LOGS)) {
    const seedLogs: ActivityLog[] = [
      {
        id: generateId('log'),
        timestamp: new Date().toISOString(),
        pengguna: 'Sistem',
        aktivitas: 'Inisialisasi Database',
        modul: 'Core',
        keterangan: 'Sistem Administrasi Guru & KPI MA Raudlatut Tholibin siap digunakan.',
      },
    ];
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(seedLogs));
  }
}

// ==================== AUTH & SESSION ====================
export function getCurrentSession(): AuthSession | null {
  const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
  if (!raw) return null;
  try {
    const session: AuthSession = JSON.parse(raw);
    if (new Date(session.expiresAt) <= new Date()) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function setSession(session: AuthSession): void {
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

// ==================== ADMIN REPO ====================
export function getAdminUser() {
  const raw = localStorage.getItem(STORAGE_KEYS.ADMIN);
  return raw ? JSON.parse(raw) : null;
}

export function updateAdminPassword(newPasswordHash: string) {
  const admin = getAdminUser();
  if (admin) {
    admin.passwordHash = newPasswordHash;
    localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(admin));
    logActivity('admin', 'Ubah Password Admin', 'Keamanan', 'Password admin berhasil diubah.');
  }
}

// ==================== GURU REPO ====================
export function getGurus(): GuruUser[] {
  const raw = localStorage.getItem(STORAGE_KEYS.GURUS);
  return raw ? JSON.parse(raw) : [];
}

export function saveGuru(guru: GuruUser): void {
  const gurus = getGurus();
  const index = gurus.findIndex(g => g.id === guru.id);
  if (index >= 0) {
    gurus[index] = guru;
  } else {
    gurus.push(guru);
  }
  localStorage.setItem(STORAGE_KEYS.GURUS, JSON.stringify(gurus));
}

export function approveGuru(id: string): void {
  const gurus = getGurus();
  const target = gurus.find(g => g.id === id);
  if (target) {
    target.status = 'Aktif';
    localStorage.setItem(STORAGE_KEYS.GURUS, JSON.stringify(gurus));
    logActivity('admin', 'Persetujuan Akun', 'MasterGuru', `Akun guru ${target.namaGuru} telah disetujui.`);
  }
}

export function rejectGuru(id: string): void {
  const gurus = getGurus();
  const target = gurus.find(g => g.id === id);
  if (target) {
    target.status = 'Nonaktif';
    localStorage.setItem(STORAGE_KEYS.GURUS, JSON.stringify(gurus));
    logActivity('admin', 'Tolak/Nonaktifkan Akun', 'MasterGuru', `Akun guru ${target.namaGuru} dinonaktifkan.`);
  }
}

export function resetGuruPassword(id: string, defaultPasswordHash: string): void {
  const gurus = getGurus();
  const target = gurus.find(g => g.id === id);
  if (target) {
    target.passwordHash = defaultPasswordHash;
    target.mustChangePassword = true;
    localStorage.setItem(STORAGE_KEYS.GURUS, JSON.stringify(gurus));
    logActivity('admin', 'Reset Password Guru', 'MasterGuru', `Password ${target.namaGuru} direset ke default.`);
  }
}

export function updateGuruProfile(id: string, updates: Partial<GuruUser>): void {
  const gurus = getGurus();
  const target = gurus.find(g => g.id === id);
  if (target) {
    Object.assign(target, updates);
    localStorage.setItem(STORAGE_KEYS.GURUS, JSON.stringify(gurus));
    logActivity(target.namaGuru, 'Perbarui Profil', 'MasterGuru', 'Informasi akun diperbarui.');
  }
}

// ==================== 9 MODULES REPO ====================
export function getModuleRecords(moduleKey?: ModuleKey): ModuleRecord[] {
  const raw = localStorage.getItem(STORAGE_KEYS.MODULES);
  const list: ModuleRecord[] = raw ? JSON.parse(raw) : [];
  if (moduleKey) {
    return list.filter(r => r.moduleKey === moduleKey);
  }
  return list;
}

export function saveModuleRecord(record: ModuleRecord): void {
  const list = getModuleRecords();
  const idx = list.findIndex(r => r.id === record.id);
  if (idx >= 0) {
    list[idx] = record;
  } else {
    list.unshift(record);
  }
  localStorage.setItem(STORAGE_KEYS.MODULES, JSON.stringify(list));
  logActivity(record.guru || 'Guru', 'Simpan Berkas Administrasi', record.moduleKey, `Berkas disimpan pada modul ${record.moduleKey}`);
}

export function deleteModuleRecord(id: string, user: string): void {
  const list = getModuleRecords();
  const target = list.find(r => r.id === id);
  const filtered = list.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.MODULES, JSON.stringify(filtered));
  if (target) {
    logActivity(user, 'Hapus Berkas Administrasi', target.moduleKey, `Berkas dihapus dari modul ${target.moduleKey}`);
  }
}

// ==================== EVIDENCE KPI REPO ====================
export function getEvidenceList(filter?: { guru?: string; periode?: string; tahunAjaran?: string }): EvidenceKPI[] {
  const raw = localStorage.getItem(STORAGE_KEYS.EVIDENCE);
  let list: EvidenceKPI[] = raw ? JSON.parse(raw) : [];
  if (filter?.guru) list = list.filter(e => e.guru === filter.guru);
  if (filter?.periode) list = list.filter(e => e.periode === filter.periode);
  if (filter?.tahunAjaran) list = list.filter(e => e.tahunAjaran === filter.tahunAjaran);
  return list;
}

export function saveEvidence(evidence: EvidenceKPI): void {
  const list = getEvidenceList();
  const idx = list.findIndex(e => e.id === evidence.id);
  if (idx >= 0) {
    list[idx] = evidence;
  } else {
    list.unshift(evidence);
  }
  localStorage.setItem(STORAGE_KEYS.EVIDENCE, JSON.stringify(list));
  logActivity(evidence.guru, 'Unggah Evidence KPI', 'EvidenceKPI', `Evidence untuk instrumen "${evidence.instrumen}" diunggah.`);
}

export function verifyEvidenceItem(
  id: string,
  status: 'BELUM DIVERIFIKASI' | 'TERVERIFIKASI' | 'PERLU REVISI',
  catatan: string,
  verifier: string
): void {
  const list = getEvidenceList();
  const target = list.find(e => e.id === id);
  if (target) {
    target.statusVerifikasi = status;
    target.catatanVerifikator = catatan;
    target.verifiedAt = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.EVIDENCE, JSON.stringify(list));
    logActivity(verifier, 'Verifikasi Evidence KPI', 'EvidenceKPI', `Status evidence ${target.guru} (${target.instrumen}) diubah ke ${status}`);
  }
}

export function deleteEvidenceItem(id: string, user: string): void {
  const list = getEvidenceList();
  const target = list.find(e => e.id === id);
  const filtered = list.filter(e => e.id !== id);
  localStorage.setItem(STORAGE_KEYS.EVIDENCE, JSON.stringify(filtered));
  if (target) {
    logActivity(user, 'Hapus Evidence KPI', 'EvidenceKPI', `Evidence ${target.instrumen} dihapus.`);
  }
}

// ==================== PENILAIAN KPI & RANKING ====================
export function getPenilaianKPIList(periode?: string, tahunAjaran?: string): PenilaianKPI[] {
  const raw = localStorage.getItem(STORAGE_KEYS.PENILAIAN);
  let list: PenilaianKPI[] = raw ? JSON.parse(raw) : [];
  if (periode) list = list.filter(p => p.periode === periode);
  if (tahunAjaran) list = list.filter(p => p.tahunAjaran === tahunAjaran);
  return list;
}

export function calculatePredicate(score: number): KpiPredicate {
  if (score >= 91) return 'Istimewa';
  if (score >= 81) return 'Sangat Baik';
  if (score >= 71) return 'Baik';
  if (score >= 61) return 'Cukup';
  return 'Perlu Pembinaan';
}

export function savePenilaianKPI(assessment: PenilaianKPI, verifier: string): void {
  const list = getPenilaianKPIList();
  const idx = list.findIndex(
    p => p.guru === assessment.guru && p.periode === assessment.periode && p.tahunAjaran === assessment.tahunAjaran
  );
  if (idx >= 0) {
    list[idx] = assessment;
  } else {
    list.unshift(assessment);
  }
  localStorage.setItem(STORAGE_KEYS.PENILAIAN, JSON.stringify(list));
  logActivity(verifier, 'Input Penilaian KPI', 'PenilaianKPI', `Penilaian untuk ${assessment.guru} disimpan. Nilai: ${assessment.nilaiKPI}`);
}

export function getRankingGuru(periode: string, tahunAjaran: string): RankingItem[] {
  const assessments = getPenilaianKPIList(periode, tahunAjaran);
  // Sort by latest score descending
  const sorted = [...assessments].sort((a, b) => b.nilaiKPI - a.nilaiKPI);
  return sorted.map((item, idx) => ({
    periode: item.periode,
    tahunAjaran: item.tahunAjaran,
    guru: item.guru,
    nilaiKPI: Math.round(item.nilaiKPI * 100) / 100,
    predikat: item.predikat,
    peringkat: idx + 1,
    kelengkapanEvidence: item.kelengkapanEvidence,
  }));
}

// ==================== REWARDS & COACHING ====================
export function getRewards(): RewardItem[] {
  const raw = localStorage.getItem(STORAGE_KEYS.REWARDS);
  return raw ? JSON.parse(raw) : [];
}

export function saveReward(item: RewardItem, user: string): void {
  const list = getRewards();
  const idx = list.findIndex(r => r.id === item.id);
  if (idx >= 0) list[idx] = item;
  else list.unshift(item);
  localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(list));
  logActivity(user, 'Catat Reward', 'Reward', `Penetapan reward "${item.kategoriReward}" untuk ${item.guru}`);
}

export function deleteReward(id: string, user: string): void {
  const list = getRewards();
  const filtered = list.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(filtered));
  logActivity(user, 'Hapus Reward', 'Reward', `Item reward ID ${id} dihapus.`);
}

export function getCoachings(): CoachingItem[] {
  const raw = localStorage.getItem(STORAGE_KEYS.COACHINGS);
  return raw ? JSON.parse(raw) : [];
}

export function saveCoaching(item: CoachingItem, user: string): void {
  const list = getCoachings();
  const idx = list.findIndex(c => c.id === item.id);
  if (idx >= 0) list[idx] = item;
  else list.unshift(item);
  localStorage.setItem(STORAGE_KEYS.COACHINGS, JSON.stringify(list));
  logActivity(user, 'Catat Coaching', 'Coaching', `Form coaching untuk ${item.guru} (${item.areaPembinaan}) disimpan.`);
}

export function deleteCoaching(id: string, user: string): void {
  const list = getCoachings();
  const filtered = list.filter(c => c.id !== id);
  localStorage.setItem(STORAGE_KEYS.COACHINGS, JSON.stringify(filtered));
  logActivity(user, 'Hapus Coaching', 'Coaching', `Catatan coaching ${id} dihapus.`);
}

// ==================== LOGS & SETTINGS ====================
export function getActivityLogs(): ActivityLog[] {
  const raw = localStorage.getItem(STORAGE_KEYS.LOGS);
  return raw ? JSON.parse(raw) : [];
}

export function logActivity(pengguna: string, aktivitas: string, modul: string, keterangan: string): void {
  try {
    const logs = getActivityLogs();
    const newLog: ActivityLog = {
      id: generateId('log'),
      timestamp: new Date().toISOString(),
      pengguna,
      aktivitas,
      modul,
      keterangan,
    };
    logs.unshift(newLog);
    // Keep max 250 logs
    const trimmed = logs.slice(0, 250);
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(trimmed));
  } catch (e) {
    console.warn('Gagal mencatat log:', e);
  }
}

export function getSettings(): AppSettings {
  const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  if (raw) return JSON.parse(raw);
  return {
    gasWebAppUrl: '',
    activeTahunAjaran: '2025/2026',
    activeSemester: 'Semester Ganjil',
    namaMadrasah: MADRASAH_INFO.name,
    alamatMadrasah: MADRASAH_INFO.address,
    kepalaMadrasah: 'H. Moh. Nashihudin, S.Ag., M.S.I.',
    nipKepala: '197105151998031002',
  };
}

export function saveSettings(settings: AppSettings, user: string): void {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  logActivity(user, 'Perbarui Pengaturan', 'Pengaturan', 'Konfigurasi madrasah & tahun ajaran diperbarui.');
}

// ==================== BACKUP & SINKRONISASI ====================
export function exportDatabaseJSON(): string {
  const data = {
    exportDate: new Date().toISOString(),
    madrasah: MADRASAH_INFO.name,
    gurus: getGurus(),
    modules: getModuleRecords(),
    evidence: getEvidenceList(),
    penilaian: getPenilaianKPIList(),
    rewards: getRewards(),
    coachings: getCoachings(),
    logs: getActivityLogs(),
    settings: getSettings(),
  };
  return JSON.stringify(data, null, 2);
}

export function importDatabaseJSON(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString);
    if (data.gurus) localStorage.setItem(STORAGE_KEYS.GURUS, JSON.stringify(data.gurus));
    if (data.modules) localStorage.setItem(STORAGE_KEYS.MODULES, JSON.stringify(data.modules));
    if (data.evidence) localStorage.setItem(STORAGE_KEYS.EVIDENCE, JSON.stringify(data.evidence));
    if (data.penilaian) localStorage.setItem(STORAGE_KEYS.PENILAIAN, JSON.stringify(data.penilaian));
    if (data.rewards) localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(data.rewards));
    if (data.coachings) localStorage.setItem(STORAGE_KEYS.COACHINGS, JSON.stringify(data.coachings));
    if (data.settings) localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data.settings));
    logActivity('Admin', 'Import Data Backup', 'Pengaturan', 'Basis data berhasil dipulihkan dari berkas backup.');
    return true;
  } catch (err) {
    console.error('Import gagal:', err);
    return false;
  }
}

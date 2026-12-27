export type UserRole = 'admin' | 'guru';

export type GuruStatus = 'Aktif' | 'Pending' | 'Nonaktif';

export interface GuruUser {
  id: string;
  namaGuru: string;
  nip: string;
  mataPelajaran: string;
  username: string;
  passwordHash: string;
  pinAkses: string;
  status: GuruStatus;
  mustChangePassword?: boolean;
  registeredAt: string;
}

export interface AdminUser {
  id: string;
  username: string;
  passwordHash: string;
  nama: string;
}

export interface AuthSession {
  token: string;
  role: UserRole;
  user: GuruUser | AdminUser;
  loginAt: string;
  expiresAt: string;
}

export type ModuleKey =
  | 'CPTP'
  | 'ProtaPromes'
  | 'RPP'
  | 'BankSoal'
  | 'Media'
  | 'SuratTugas'
  | 'Sertifikat'
  | 'Absensi'
  | 'Nilai';

export interface ModuleDefinition {
  key: ModuleKey;
  name: string;
  sheet: string;
  title: string;
  fields: string[];
  description: string;
}

export interface FileAttachment {
  name: string;
  mimeType: string;
  base64: string;
  size?: number;
}

export interface ModuleRecord {
  id: string;
  moduleKey: ModuleKey;
  timestamp: string;
  tahunAjaran: string;
  periode: string;
  guru: string;
  data: Record<string, any>;
  fileUrl?: string;
  fileData?: FileAttachment;
}

export interface KpiArea {
  name: string;
  weight: number;
  description: string;
}

export type VerificationStatus = 'BELUM DIVERIFIKASI' | 'TERVERIFIKASI' | 'PERLU REVISI';

export interface EvidenceKPI {
  id: string;
  timestamp: string;
  periode: string;
  tahunAjaran: string;
  guru: string;
  instrumen: string;
  areaKPI: string;
  deskripsi: string;
  uploadUrl?: string;
  fileData?: FileAttachment;
  statusVerifikasi: VerificationStatus;
  catatanVerifikator: string;
  verifiedAt?: string;
}

export type KpiPredicate = 'Istimewa' | 'Sangat Baik' | 'Baik' | 'Cukup' | 'Perlu Pembinaan';

export interface PenilaianKPI {
  id: string;
  timestamp: string;
  periode: string;
  tahunAjaran: string;
  guru: string;
  scores: Record<string, number>; // 1 to 5 for each KpiArea.name
  notes?: Record<string, string>;
  nilaiKPI: number; // 0 - 100
  predikat: KpiPredicate;
  kelengkapanEvidence: number; // 0 - 100 %
  status: 'TERVERIFIKASI' | 'DRAFT';
}

export interface RankingItem {
  periode: string;
  tahunAjaran: string;
  guru: string;
  nilaiKPI: number;
  predikat: KpiPredicate;
  peringkat: number;
  kelengkapanEvidence: number;
}

export interface RewardItem {
  id: string;
  timestamp: string;
  periode: string;
  tahunAjaran: string;
  guru: string;
  kategoriReward: string;
  bentukReward: string;
  keterangan: string;
  status: 'Diusulkan' | 'Ditetapkan' | 'Diterima';
}

export interface CoachingItem {
  id: string;
  timestamp: string;
  periode: string;
  tahunAjaran: string;
  guru: string;
  areaPembinaan: string;
  catatan: string;
  rencanaTindakLanjut: string;
  targetTanggal: string;
  status: 'Rencana' | 'Berjalan' | 'Selesai';
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  pengguna: string;
  aktivitas: string;
  modul: string;
  keterangan: string;
}

export interface AppSettings {
  gasWebAppUrl: string;
  activeTahunAjaran: string;
  activeSemester: string;
  namaMadrasah: string;
  alamatMadrasah: string;
  kepalaMadrasah: string;
  nipKepala: string;
}

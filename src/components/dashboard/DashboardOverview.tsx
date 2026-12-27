import React from 'react';
import {
  FileText,
  FileCheck2,
  Award,
  Users,
  Plus,
  ArrowRight,
  Sparkles,
  BookOpen,
  Calendar,
  Layers,
  HelpCircle,
  Video,
  Mail,
  GraduationCap,
  ClipboardList,
  BarChart3,
  Clock,
} from 'lucide-react';
import {
  ActivityLog,
  AuthSession,
  GuruUser,
  ModuleKey,
} from '../../types';
import {
  MODULES,
  KPI_AREAS,
  MADRASAH_INFO,
} from '../../utils/constants';
import {
  getModuleRecords,
  getEvidenceList,
  getGurus,
  getPenilaianKPIList,
  getActivityLogs,
} from '../../utils/storage';

interface DashboardOverviewProps {
  session: AuthSession;
  activeTahunAjaran: string;
  activeSemester: string;
  onNavigate: (view: string) => void;
  onOpenQuickUpload: () => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  session,
  activeTahunAjaran,
  activeSemester,
  onNavigate,
  onOpenQuickUpload,
}) => {
  const isGuru = session.role === 'guru';
  const guru = isGuru ? (session.user as GuruUser) : null;

  const allModules = getModuleRecords();
  const allEvidence = getEvidenceList();
  const allGurus = getGurus();
  const allPenilaian = getPenilaianKPIList(activeSemester, activeTahunAjaran);
  const recentLogs: ActivityLog[] = getActivityLogs().slice(0, 5);

  // Filtered stats for teacher vs admin
  const userModulesCount = isGuru
    ? allModules.filter((m) => m.guru.toLowerCase() === guru?.namaGuru.toLowerCase()).length
    : allModules.length;

  const userEvidenceVerified = isGuru
    ? allEvidence.filter(
        (e) =>
          e.guru.toLowerCase() === guru?.namaGuru.toLowerCase() &&
          e.statusVerifikasi === 'TERVERIFIKASI'
      ).length
    : allEvidence.filter((e) => e.statusVerifikasi === 'TERVERIFIKASI').length;

  const myAssessment = isGuru
    ? allPenilaian.find((p) => p.guru.toLowerCase() === guru?.namaGuru.toLowerCase())
    : null;

  const avgKpi = allPenilaian.length
    ? (allPenilaian.reduce((acc, p) => acc + p.nilaiKPI, 0) / allPenilaian.length).toFixed(1)
    : '0';

  const pendingGurus = allGurus.filter((g) => g.status === 'Pending').length;

  const getModuleIcon = (key: ModuleKey) => {
    switch (key) {
      case 'CPTP':
        return <BookOpen className="w-4 h-4 text-emerald-700" />;
      case 'ProtaPromes':
        return <Calendar className="w-4 h-4 text-emerald-700" />;
      case 'RPP':
        return <Layers className="w-4 h-4 text-emerald-700" />;
      case 'BankSoal':
        return <HelpCircle className="w-4 h-4 text-emerald-700" />;
      case 'Media':
        return <Video className="w-4 h-4 text-emerald-700" />;
      case 'SuratTugas':
        return <Mail className="w-4 h-4 text-emerald-700" />;
      case 'Sertifikat':
        return <GraduationCap className="w-4 h-4 text-emerald-700" />;
      case 'Absensi':
        return <ClipboardList className="w-4 h-4 text-emerald-700" />;
      case 'Nilai':
        return <BarChart3 className="w-4 h-4 text-emerald-700" />;
      default:
        return <FileText className="w-4 h-4 text-emerald-700" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Welcome Card with Serene Madrasah Background */}
      <div
        className="rounded-3xl p-6 sm:p-8 shadow-sm border border-emerald-900/40 relative overflow-hidden bg-cover bg-center text-white"
        style={{
          backgroundImage: "url('/src/assets/images/bg_madrasah_sejuk_1798378838636.jpg')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/85 to-emerald-950/70" />

        <div className="absolute -right-10 -bottom-10 opacity-15 pointer-events-none">
          <img
            src={MADRASAH_INFO.logoUrl}
            alt="Emblem"
            className="w-80 h-80 object-contain"
          />
        </div>

        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-900/60 border border-emerald-700/40 rounded-full text-xs font-semibold text-emerald-300">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
            <span>Tahun Ajaran {activeTahunAjaran} · {activeSemester}</span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Selamat Datang,{' '}
              <span className="text-emerald-400">
                {isGuru ? guru?.namaGuru : 'Administrator Madrasah'}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
              {isGuru
                ? `Pendidik Pengampu ${guru?.mataPelajaran} · Pastikan kelengkapan berkas perangkat ajar dan bukti fisik 11 instrumen KPI Anda terunggah dengan tertib.`
                : 'Pusat komando tata kelola administrasi guru, supervisi perangkat ajar, dan evaluasi capaian Key Performance Indicator (KPI) MA Raudlatut Tholibin Pakis.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenQuickUpload}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Unggah Perangkat Ajar
            </button>

            <button
              type="button"
              onClick={() => onNavigate('evidence')}
              className="px-4 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <FileCheck2 className="w-4 h-4 text-emerald-400" />
              Kelola Bukti Fisik KPI
            </button>

            {isGuru && (
              <button
                type="button"
                onClick={() => onNavigate('my_performance')}
                className="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-yellow-300 border border-yellow-500/30 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Award className="w-4 h-4 text-yellow-400" />
                Lihat Rapor Kinerja Saya
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {isGuru ? 'Berkas Saya' : 'Total Berkas'}
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono">
              {userModulesCount}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Tersimpan di 9 modul perangkat ajar
            </p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Evidence Terverifikasi
            </span>
            <div className="p-2 bg-blue-50 text-blue-700 rounded-lg">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono">
              {userEvidenceVerified}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Dari 11 instrumen kinerja madrasah
            </p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {isGuru ? 'Skor KPI Saya' : 'Rata-rata KPI'}
            </span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono">
              {isGuru
                ? myAssessment
                  ? myAssessment.nilaiKPI.toFixed(1)
                  : '-'
                : avgKpi}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {isGuru
                ? myAssessment
                  ? `Predikat: ${myAssessment.predikat}`
                  : 'Belum dinilai semester ini'
                : 'Dari seluruh pendidik aktif'}
            </p>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {isGuru ? 'Status Akun' : 'Tenaga Pendidik'}
            </span>
            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono">
              {isGuru ? (
                <span className="text-emerald-700 text-lg font-bold">Aktif</span>
              ) : (
                allGurus.filter((g) => g.status === 'Aktif').length
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {isGuru
                ? `PIN Akses: ${guru?.pinAkses}`
                : pendingGurus > 0
                ? `${pendingGurus} pendaftaran menunggu persetujuan`
                : 'Seluruh akun guru telah aktif'}
            </p>
          </div>
        </div>
      </div>

      {/* 9 Modules Quick Launch Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">
              9 Modul Administrasi Guru & Perangkat Ajar
            </h3>
            <p className="text-xs text-slate-500">
              Akses cepat pengisian dan rekapitulasi berkas mengajar
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MODULES.map((m) => {
            const count = allModules.filter((r) => r.moduleKey === m.key).length;

            return (
              <div
                key={m.key}
                onClick={() => onNavigate(`module_${m.key}`)}
                className="bg-white border border-slate-200 hover:border-emerald-500 rounded-2xl p-4 shadow-2xs hover:shadow-sm cursor-pointer transition flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 group-hover:bg-emerald-50 text-slate-600 group-hover:text-emerald-700 flex items-center justify-center transition">
                    {getModuleIcon(m.key)}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-900 group-hover:text-emerald-800 transition">
                      {m.name}
                    </h4>
                    <p className="text-[11px] text-slate-400 font-mono">
                      {count} berkas tersimpan
                    </p>
                  </div>
                </div>

                <div className="w-7 h-7 rounded-lg bg-slate-50 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center text-slate-400 transition">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Column Section: 7 KPI Areas & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 7 KPI Areas */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
                7 Area Penilaian KPI Madrasah
              </h3>
              <p className="text-[11px] text-slate-500">
                Standar evaluasi kinerja pendidik dengan total bobot 100%
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('evidence')}
              className="text-xs text-emerald-700 font-semibold hover:underline"
            >
              Lihat Instrumen &rarr;
            </button>
          </div>

          <div className="space-y-2.5">
            {KPI_AREAS.map((area, idx) => (
              <div
                key={area.name}
                className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-slate-400 font-bold text-[11px]">
                    0{idx + 1}.
                  </span>
                  <div>
                    <span className="font-semibold text-slate-800">{area.name}</span>
                    <span className="text-[11px] text-slate-400 block">{area.description}</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-white border border-slate-200 rounded-md font-mono font-bold text-emerald-800 text-[11px] shrink-0">
                  {area.weight}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Recent Activity Stream */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-700" />
                <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
                  Aktivitas Terkini
                </h3>
              </div>
              {session.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => onNavigate('logs')}
                  className="text-xs text-emerald-700 font-semibold hover:underline"
                >
                  Semua Log &rarr;
                </button>
              )}
            </div>

            <div className="space-y-3 mt-3">
              {recentLogs.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">Belum ada riwayat aktivitas.</p>
              ) : (
                recentLogs.map((log) => (
                  <div key={log.id} className="text-xs space-y-0.5">
                    <div className="flex items-center justify-between">
                      <strong className="text-slate-900 text-[11px]">{log.pengguna}</strong>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(log.timestamp).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-emerald-800 font-medium text-[11px]">{log.aktivitas}</p>
                    <p className="text-slate-500 text-[11px] line-clamp-1">{log.keterangan}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900">
            <p className="font-semibold mb-0.5">💡 Tips Pengelolaan:</p>
            <p className="text-[11px] text-emerald-800">
              Pastikan Anda mengunggah berkas administrasi dan melampirkan tautan Google Drive sebelum batas akhir supervisi semester.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

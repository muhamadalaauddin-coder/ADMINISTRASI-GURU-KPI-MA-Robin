import React from 'react';
import {
  LayoutDashboard,
  FileText,
  FileCheck2,
  Trophy,
  Award,
  HeartHandshake,
  Users,
  History,
  Settings,
  BookOpen,
  Calendar,
  Layers,
  HelpCircle,
  Video,
  Mail,
  GraduationCap,
  ClipboardList,
  BarChart3,
} from 'lucide-react';
import { AuthSession, GuruUser, ModuleKey } from '../../types';
import { MODULES, MADRASAH_INFO } from '../../utils/constants';

interface SidebarProps {
  session: AuthSession;
  activeNav: string;
  onNavigate: (view: string) => void;
  pendingGurusCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  session,
  activeNav,
  onNavigate,
  pendingGurusCount,
}) => {
  const getModuleIcon = (key: ModuleKey) => {
    switch (key) {
      case 'CPTP':
        return <BookOpen className="w-4 h-4" />;
      case 'ProtaPromes':
        return <Calendar className="w-4 h-4" />;
      case 'RPP':
        return <Layers className="w-4 h-4" />;
      case 'BankSoal':
        return <HelpCircle className="w-4 h-4" />;
      case 'Media':
        return <Video className="w-4 h-4" />;
      case 'SuratTugas':
        return <Mail className="w-4 h-4" />;
      case 'Sertifikat':
        return <GraduationCap className="w-4 h-4" />;
      case 'Absensi':
        return <ClipboardList className="w-4 h-4" />;
      case 'Nilai':
        return <BarChart3 className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between shrink-0 no-print">
      <div className="space-y-6">
        {/* Main Section */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3">
            Menu Utama
          </span>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
              activeNav === 'dashboard'
                ? 'bg-emerald-50 text-emerald-800'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 text-emerald-700" />
            Dashboard Beranda
          </button>
        </div>

        {/* 9 Administration Modules */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3">
            Administrasi Guru (9 Modul)
          </span>
          <div className="space-y-0.5">
            {MODULES.map((m) => {
              const viewId = `module_${m.key}`;
              const isActive = activeNav === viewId;

              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => onNavigate(viewId)}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <span className={isActive ? 'text-emerald-700' : 'text-slate-400'}>
                      {getModuleIcon(m.key)}
                    </span>
                    <span className="truncate">{m.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {m.sheet.replace('Sheet', 'S')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* KPI & Evaluasi Section */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3">
            Evaluasi & Prestasi KPI
          </span>
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => onNavigate('evidence')}
              className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                activeNav === 'evidence'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <FileCheck2 className="w-4 h-4 text-emerald-600" />
              Evidence (11 Instrumen)
            </button>

            {session.role === 'admin' ? (
              <button
                type="button"
                onClick={() => onNavigate('ranking')}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  activeNav === 'ranking'
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Trophy className="w-4 h-4 text-amber-500" />
                Papan Peringkat Kinerja
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('my_performance')}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  activeNav === 'my_performance'
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Award className="w-4 h-4 text-emerald-700" />
                Rapor Kinerja Saya
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate('rewards')}
              className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                activeNav === 'rewards'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Award className="w-4 h-4 text-yellow-500" />
              Reward & Apresiasi
            </button>

            <button
              type="button"
              onClick={() => onNavigate('coaching')}
              className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                activeNav === 'coaching'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <HeartHandshake className="w-4 h-4 text-emerald-700" />
              Coaching & Pembinaan
            </button>
          </div>
        </div>

        {/* Admin Management Section */}
        {session.role === 'admin' && (
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3">
              Administrasi Sistem
            </span>
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => onNavigate('gurus')}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  activeNav === 'gurus'
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-slate-500" />
                  <span>Akun Guru</span>
                </div>
                {pendingGurusCount > 0 && (
                  <span className="px-1.5 py-0.2 bg-amber-500 text-white rounded-full text-[10px] font-bold">
                    {pendingGurusCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onNavigate('logs')}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  activeNav === 'logs'
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <History className="w-4 h-4 text-slate-500" />
                Log Aktivitas
              </button>

              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  activeNav === 'settings'
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Settings className="w-4 h-4 text-slate-500" />
                Pengaturan
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info in Sidebar */}
      <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
        <p className="font-semibold text-slate-700">{MADRASAH_INFO.name}</p>
        <p className="text-[10px] text-slate-400">{MADRASAH_INFO.subName}</p>
        <div className="pt-1.5 border-t border-slate-100 text-[10px] text-emerald-800 leading-tight">
          <span className="text-slate-400 block">Website Builder:</span>
          <span className="font-semibold text-slate-700">{MADRASAH_INFO.builder}</span>
        </div>
      </div>
    </aside>
  );
};

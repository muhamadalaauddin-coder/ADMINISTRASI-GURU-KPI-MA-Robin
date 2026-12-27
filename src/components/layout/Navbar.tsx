import React, { useState } from 'react';
import {
  LogOut,
  KeyRound,
  User,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import { AuthSession, GuruUser } from '../../types';
import { MADRASAH_INFO } from '../../utils/constants';

interface NavbarProps {
  session: AuthSession;
  activeNav: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  onOpenChangePassword: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  session,
  activeNav,
  onNavigate,
  onLogout,
  onOpenChangePassword,
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const userName =
    session.role === 'admin'
      ? 'Administrator'
      : (session.user as GuruUser).namaGuru;

  const userSub =
    session.role === 'admin'
      ? 'Super Admin'
      : (session.user as GuruUser).mataPelajaran;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Title (One line, clean wordmark) */}
        <div
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-3 cursor-pointer select-none whitespace-nowrap shrink-0"
        >
          <img
            src={MADRASAH_INFO.logoUrl}
            alt="Logo MA Raudlatut Tholibin"
            className="w-9 h-9 object-contain rounded-full shadow-xs"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight text-slate-900 leading-tight">
              {MADRASAH_INFO.name}
            </span>
            <span className="text-[10px] text-emerald-700 font-semibold uppercase tracking-wider">
              {MADRASAH_INFO.subName}
            </span>
          </div>
        </div>

        {/* Zone 2: 4-5 concise single-line nav links with hover underlines */}
        <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-600">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-emerald-800 ${
              activeNav === 'dashboard'
                ? 'text-emerald-800 border-b-2 border-emerald-700 pb-0.5'
                : 'text-slate-600'
            }`}
          >
            Dashboard
          </button>

          <button
            type="button"
            onClick={() => onNavigate('modules')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-emerald-800 ${
              activeNav.startsWith('module_') || activeNav === 'modules'
                ? 'text-emerald-800 border-b-2 border-emerald-700 pb-0.5'
                : 'text-slate-600'
            }`}
          >
            Administrasi (9 Modul)
          </button>

          <button
            type="button"
            onClick={() => onNavigate('evidence')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-emerald-800 ${
              activeNav === 'evidence'
                ? 'text-emerald-800 border-b-2 border-emerald-700 pb-0.5'
                : 'text-slate-600'
            }`}
          >
            Bukti Fisik KPI
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate(session.role === 'admin' ? 'ranking' : 'my_performance')
            }
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-emerald-800 ${
              activeNav === 'ranking' || activeNav === 'my_performance'
                ? 'text-emerald-800 border-b-2 border-emerald-700 pb-0.5'
                : 'text-slate-600'
            }`}
          >
            {session.role === 'admin' ? 'Papan Peringkat' : 'Kinerja Saya'}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('rewards')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-emerald-800 ${
              activeNav === 'rewards' || activeNav === 'coaching'
                ? 'text-emerald-800 border-b-2 border-emerald-700 pb-0.5'
                : 'text-slate-600'
            }`}
          >
            Apresiasi & Pembinaan
          </button>

          {session.role === 'admin' && (
            <button
              type="button"
              onClick={() => onNavigate('gurus')}
              className={`transition-colors whitespace-nowrap shrink-0 hover:text-emerald-800 ${
                activeNav === 'gurus'
                  ? 'text-emerald-800 border-b-2 border-emerald-700 pb-0.5'
                : 'text-slate-600'
              }`}
            >
              Akun Guru
            </button>
          )}
        </nav>

        {/* Zone 3: 1 Primary Action Profile Menu */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2.5 p-1.5 pl-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50/80 transition text-left"
          >
            <div className="w-7 h-7 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs">
              {session.role === 'admin' ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                userName.charAt(0)
              )}
            </div>

            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold text-slate-900 leading-tight line-clamp-1 max-w-[130px]">
                {userName}
              </div>
              <div className="text-[10px] text-emerald-800 font-semibold leading-tight line-clamp-1">
                {userSub}
              </div>
            </div>

            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Profile Dropdown */}
          {isProfileOpen && (
            <div
              onMouseLeave={() => setIsProfileOpen(false)}
              className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs animate-in fade-in slide-in-from-top-1"
            >
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="font-bold text-slate-900 line-clamp-1">{userName}</p>
                <p className="text-[11px] text-slate-500 font-mono">
                  Role: <span className="text-emerald-700 font-bold uppercase">{session.role}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen(false);
                  onOpenChangePassword();
                }}
                className="w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2"
              >
                <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                Ganti Kata Sandi
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen(false);
                  onNavigate('settings');
                }}
                className="w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2"
              >
                <User className="w-3.5 h-3.5 text-slate-400" />
                Pengaturan Sistem
              </button>

              <div className="border-t border-slate-100 my-1" />

              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen(false);
                  onLogout();
                }}
                className="w-full px-4 py-2 text-left text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar dari Sistem
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

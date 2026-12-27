import React, { useState, useEffect } from 'react';
import { AuthSession, GuruUser } from './types';
import {
  getCurrentSession,
  clearSession,
  initializeStorage,
  getSettings,
  getGurus,
} from './utils/storage';
import { MODULES, MADRASAH_INFO } from './utils/constants';
import { AuthPage } from './components/auth/AuthPage';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardOverview } from './components/dashboard/DashboardOverview';
import { ModuleListView } from './components/modules/ModuleListView';
import { ModuleFormModal } from './components/modules/ModuleFormModal';
import { EvidenceManager } from './components/kpi/EvidenceManager';
import { RankingView } from './components/kpi/RankingView';
import { TeacherPerformanceView } from './components/kpi/TeacherPerformanceView';
import { RewardManager } from './components/kpi/RewardManager';
import { CoachingManager } from './components/kpi/CoachingManager';
import { GuruManagement } from './components/admin/GuruManagement';
import { ActivityLogView } from './components/admin/ActivityLogView';
import { SettingsView } from './components/settings/SettingsView';
import { ChangePasswordModal } from './components/auth/ChangePasswordModal';

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [activeNav, setActiveNav] = useState<string>('dashboard');
  const [isInitializing, setIsInitializing] = useState(true);

  // App settings state
  const [settings, setSettings] = useState(() => getSettings());
  const [gurus, setGurus] = useState<GuruUser[]>([]);

  // Password change modal
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  // Quick module upload modal
  const [quickUploadModuleKey, setQuickUploadModuleKey] = useState<string | null>(null);

  // Initialize storage & session
  useEffect(() => {
    async function init() {
      await initializeStorage();
      const current = getCurrentSession();
      setSession(current);
      setSettings(getSettings());
      setGurus(getGurus());
      setIsInitializing(false);
    }
    init();
  }, []);

  const handleLogout = () => {
    clearSession();
    setSession(null);
    setActiveNav('dashboard');
  };

  const refreshAll = () => {
    setSettings(getSettings());
    setGurus(getGurus());
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white text-xs">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="font-semibold text-emerald-400">
            Menyiapkan Sistem Administrasi & KPI MA Raudlatut Tholibin...
          </p>
        </div>
      </div>
    );
  }

  // Not logged in -> Show Auth Page
  if (!session) {
    return (
      <AuthPage
        onLoginSuccess={(newSession) => {
          setSession(newSession);
          setActiveNav('dashboard');
          refreshAll();
        }}
      />
    );
  }

  const pendingGurusCount = gurus.filter((g) => g.status === 'Pending').length;

  // Selected module definition for 9 modules view
  const currentModuleDef = MODULES.find((m) => `module_${m.key}` === activeNav);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        session={session}
        activeNav={activeNav}
        onNavigate={(view) => setActiveNav(view)}
        onLogout={handleLogout}
        onOpenChangePassword={() => setIsChangePasswordOpen(true)}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Sidebar Navigation */}
        <Sidebar
          session={session}
          activeNav={activeNav}
          onNavigate={(view) => setActiveNav(view)}
          pendingGurusCount={pendingGurusCount}
        />

        {/* Viewport Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {activeNav === 'dashboard' && (
            <DashboardOverview
              session={session}
              activeTahunAjaran={settings.activeTahunAjaran}
              activeSemester={settings.activeSemester}
              onNavigate={(view) => setActiveNav(view)}
              onOpenQuickUpload={() => setQuickUploadModuleKey('RPP')}
            />
          )}

          {currentModuleDef && (
            <ModuleListView
              key={currentModuleDef.key}
              module={currentModuleDef}
              session={session}
              activeTahunAjaran={settings.activeTahunAjaran}
              activeSemester={settings.activeSemester}
            />
          )}

          {activeNav === 'evidence' && (
            <EvidenceManager
              session={session}
              activeTahunAjaran={settings.activeTahunAjaran}
              activeSemester={settings.activeSemester}
            />
          )}

          {activeNav === 'ranking' && (
            <RankingView
              session={session}
              activeTahunAjaran={settings.activeTahunAjaran}
              activeSemester={settings.activeSemester}
            />
          )}

          {activeNav === 'my_performance' && (
            <TeacherPerformanceView
              session={session}
              activeTahunAjaran={settings.activeTahunAjaran}
              activeSemester={settings.activeSemester}
            />
          )}

          {activeNav === 'rewards' && (
            <RewardManager
              session={session}
              activeTahunAjaran={settings.activeTahunAjaran}
              activeSemester={settings.activeSemester}
            />
          )}

          {activeNav === 'coaching' && (
            <CoachingManager
              session={session}
              activeTahunAjaran={settings.activeTahunAjaran}
              activeSemester={settings.activeSemester}
            />
          )}

          {activeNav === 'gurus' && session.role === 'admin' && (
            <GuruManagement onRefresh={refreshAll} />
          )}

          {activeNav === 'logs' && session.role === 'admin' && <ActivityLogView />}

          {activeNav === 'settings' && (
            <SettingsView session={session} onRefreshAll={refreshAll} />
          )}
        </main>
      </div>

      {/* App Footer */}
      <footer className="border-t border-slate-200 bg-white py-3 px-6 text-xs text-slate-500 no-print">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} {MADRASAH_INFO.name} {MADRASAH_INFO.subName}</span>
          <span className="text-slate-600">
            Website Builder: <strong className="text-emerald-800">{MADRASAH_INFO.builder}</strong>
          </span>
        </div>
      </footer>

      {/* Global Modals */}
      {isChangePasswordOpen && (
        <ChangePasswordModal
          session={session}
          onClose={() => setIsChangePasswordOpen(false)}
          onSuccess={() => {
            setIsChangePasswordOpen(false);
            alert('Kata sandi akun Anda berhasil diperbarui.');
          }}
        />
      )}

      {quickUploadModuleKey && (
        <ModuleFormModal
          module={
            MODULES.find((m) => m.key === quickUploadModuleKey) || MODULES[2]
          }
          session={session}
          gurus={gurus}
          activeTahunAjaran={settings.activeTahunAjaran}
          activeSemester={settings.activeSemester}
          onClose={() => setQuickUploadModuleKey(null)}
          onSuccess={() => {
            setQuickUploadModuleKey(null);
            refreshAll();
            setActiveNav(`module_${quickUploadModuleKey}`);
          }}
        />
      )}
    </div>
  );
}

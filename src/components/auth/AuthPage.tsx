import React, { useState } from 'react';
import {
  Lock,
  User,
  ShieldCheck,
  UserPlus,
  LogIn,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Sparkles,
  School,
  FileCheck2,
  Award,
} from 'lucide-react';
import { MADRASAH_INFO, MAPEL_OPTIONS } from '../../utils/constants';
import { hashPassword, verifyPassword, generateId } from '../../utils/crypto';
import {
  getAdminUser,
  getGurus,
  saveGuru,
  setSession,
  logActivity,
} from '../../utils/storage';
import { AuthSession, GuruUser } from '../../types';
import { ForceChangePasswordModal } from './ForceChangePasswordModal';

interface AuthPageProps {
  onLoginSuccess: (session: AuthSession) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLoginSuccess }) => {
  const [activeTab, setActiveTab] = useState<'guru' | 'admin' | 'register'>('guru');

  // Form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Register form states
  const [regNama, setRegNama] = useState('');
  const [regNip, setRegNip] = useState('');
  const [regMapel, setRegMapel] = useState(MAPEL_OPTIONS[0]);
  const [regUsername, setRegUsername] = useState('');
  const [regPin, setRegPin] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  // Forced password change modal state
  const [pendingGuruUser, setPendingGuruUser] = useState<GuruUser | null>(null);

  // Handle Login Admin
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const admin = getAdminUser();
      if (!admin) {
        setErrorMessage('Data administrator tidak ditemukan.');
        setLoading(false);
        return;
      }

      if (username.trim() !== admin.username) {
        setErrorMessage('Username atau password admin salah.');
        setLoading(false);
        return;
      }

      const isValid = await verifyPassword(password, admin.passwordHash);
      if (!isValid) {
        setErrorMessage('Username atau password admin salah.');
        setLoading(false);
        return;
      }

      const session: AuthSession = {
        token: `admin_${Date.now()}`,
        role: 'admin',
        user: admin,
        loginAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 6 * 3600 * 1000).toISOString(), // 6 hours
      };

      setSession(session);
      logActivity('admin', 'Login Admin', 'Autentikasi', 'Login dashboard administrator berhasil.');
      onLoginSuccess(session);
    } catch {
      setErrorMessage('Terjadi kesalahan saat memverifikasi kredensial.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Login Guru
  const handleGuruLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const gurus = getGurus();
      const target = gurus.find(
        (g) => g.username.toLowerCase() === username.trim().toLowerCase()
      );

      if (!target) {
        setErrorMessage('Username guru tidak terdaftar.');
        setLoading(false);
        return;
      }

      if (target.status === 'Pending') {
        setErrorMessage(
          'Akun Anda masih berstatus MENUNGGU PERSETUJUAN oleh Administrator Madrasah. Silakan hubungi admin.'
        );
        setLoading(false);
        return;
      }

      if (target.status === 'Nonaktif') {
        setErrorMessage('Akun Anda dinonaktifkan oleh Administrator Madrasah.');
        setLoading(false);
        return;
      }

      const isValid = await verifyPassword(password, target.passwordHash);
      if (!isValid) {
        setErrorMessage('Password yang Anda masukkan salah.');
        setLoading(false);
        return;
      }

      // Check if password reset requires change
      if (target.mustChangePassword) {
        setPendingGuruUser(target);
        setLoading(false);
        return;
      }

      const session: AuthSession = {
        token: `guru_${Date.now()}`,
        role: 'guru',
        user: target,
        loginAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
      };

      setSession(session);
      logActivity(target.namaGuru, 'Login Guru', 'Autentikasi', 'Login guru madrasah berhasil.');
      onLoginSuccess(session);
    } catch {
      setErrorMessage('Terjadi kesalahan sistem saat proses masuk.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Register Guru
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!regNama.trim()) {
      setErrorMessage('Nama lengkap guru wajib diisi.');
      return;
    }

    if (regPassword.length < 6) {
      setErrorMessage('Password minimal 6 karakter.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErrorMessage('Konfirmasi password tidak cocok.');
      return;
    }

    // Check unique username
    const gurus = getGurus();
    const cleanUsername = regUsername.trim().toLowerCase();
    const admin = getAdminUser();

    if (
      cleanUsername === admin?.username.toLowerCase() ||
      gurus.some((g) => g.username.toLowerCase() === cleanUsername)
    ) {
      setErrorMessage(`Username "${regUsername}" sudah digunakan. Gunakan username lain.`);
      return;
    }

    setLoading(true);
    try {
      const passHash = await hashPassword(regPassword);
      const newGuru: GuruUser = {
        id: generateId('guru'),
        namaGuru: regNama.trim(),
        nip: regNip.trim() || '-',
        mataPelajaran: regMapel,
        username: cleanUsername,
        passwordHash: passHash,
        pinAkses: regPin.trim() || '1234',
        status: 'Pending', // Wajib persetujuan admin
        mustChangePassword: false,
        registeredAt: new Date().toISOString(),
      };

      saveGuru(newGuru);
      logActivity(
        newGuru.namaGuru,
        'Registrasi Akun Baru',
        'MasterGuru',
        `Pendaftaran akun guru baru ${newGuru.namaGuru} (${newGuru.username}) status Menunggu Persetujuan.`
      );

      setSuccessMessage(
        'Pendaftaran Anda berhasil! Akun Anda sedang menunggu persetujuan (approval) Administrator Madrasah sebelum dapat login.'
      );
      // Reset form
      setRegNama('');
      setRegNip('');
      setRegUsername('');
      setRegPin('');
      setRegPassword('');
      setRegConfirmPassword('');
      setActiveTab('guru');
    } catch {
      setErrorMessage('Gagal mendaftarkan akun. Silakan ulangi kembali.');
    } finally {
      setLoading(false);
    }
  };

  const handleForcedPasswordSuccess = (updatedGuru: GuruUser) => {
    setPendingGuruUser(null);
    const session: AuthSession = {
      token: `guru_${Date.now()}`,
      role: 'guru',
      user: updatedGuru,
      loginAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
    };
    setSession(session);
    onLoginSuccess(session);
  };

  // Helper untuk mengisi cepat demo credentials
  const fillCredentials = (u: string, p: string, role: 'guru' | 'admin') => {
    setActiveTab(role);
    setUsername(u);
    setPassword(p);
    setErrorMessage('');
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-fixed flex flex-col justify-between text-slate-100 relative"
      style={{
        backgroundImage: "url('/src/assets/images/bg_madrasah_sejuk_1798378838636.jpg')",
      }}
    >
      {/* Soft and Peaceful Atmospheric Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-emerald-950/75 to-slate-950/90 backdrop-blur-[2px] pointer-events-none" />

      {/* Forced Password Modal */}
      {pendingGuruUser && (
        <ForceChangePasswordModal
          guru={pendingGuruUser}
          onSuccess={handleForcedPasswordSuccess}
        />
      )}

      {/* Header Bar */}
      <header className="relative z-10 border-b border-emerald-900/40 px-6 py-4 flex items-center justify-between bg-slate-950/40 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <img
            src={MADRASAH_INFO.logoUrl}
            alt="Logo MA Raudlatut Tholibin"
            className="w-10 h-10 object-contain rounded-full bg-white p-0.5 shadow-md"
            onError={(e) => {
              // Fallback jika path asset gambar gagal load
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <div>
            <h1 className="font-bold text-base tracking-tight text-white flex items-center gap-2">
              {MADRASAH_INFO.name}
            </h1>
            <p className="text-xs text-emerald-400 font-medium">
              {MADRASAH_INFO.subName} · Portal Administrasi & KPI Guru
            </p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs text-slate-400">
          <School className="w-4 h-4 text-emerald-400" />
          <span>Kementerian Agama RI · Madrasah Aliyah</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Madrasah Information & KPI Highlights */}
          <div className="lg:col-span-6 space-y-6 hidden lg:block">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                Tahun Ajaran Aktif 2025/2026
              </span>
              <h2 className="text-3xl font-extrabold text-white tracking-tight leading-tight">
                Peningkatan Mutu Pengajaran & Kinerja Pendidik Madrasah
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Kelola 9 berkas administrasi perangkat ajar dan pantau 7 area penilaian Key Performance Indicator (KPI) secara objektif, transparan, dan terstandar.
              </p>
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-slate-900/60 border border-emerald-900/30 rounded-xl p-3.5 backdrop-blur-xs">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2">
                  <BookOpen className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-white mb-1">9 Modul Perangkat</h4>
                <p className="text-xs text-slate-400">
                  CP/TP, Prota, Promes, RPP, Bank Soal, Media, Tugas, Sertifikat & Nilai.
                </p>
              </div>

              <div className="bg-slate-900/60 border border-emerald-900/30 rounded-xl p-3.5 backdrop-blur-xs">
                <div className="w-8 h-8 rounded-lg bg-yellow-500/20 text-yellow-400 flex items-center justify-center mb-2">
                  <Award className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-white mb-1">11 Instrumen KPI</h4>
                <p className="text-xs text-slate-400">
                  Skor tertimbang, verifikasi berkas bukti fisik & ranking semester.
                </p>
              </div>

              <div className="bg-slate-900/60 border border-emerald-900/30 rounded-xl p-3.5 backdrop-blur-xs">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-2">
                  <FileCheck2 className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-white mb-1">Bukti Dokumen Terintegrasi</h4>
                <p className="text-xs text-slate-400">
                  Unggah berkas langsung atau tautkan link Google Drive madrasah.
                </p>
              </div>

              <div className="bg-slate-900/60 border border-emerald-900/30 rounded-xl p-3.5 backdrop-blur-xs">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-2">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-white mb-1">Keamanan Berjenjang</h4>
                <p className="text-xs text-slate-400">
                  Password SHA-256 hash, approval akun admin, & reset terlindungi.
                </p>
              </div>
            </div>

            {/* Quick Demo Fill Buttons */}
            <div className="bg-emerald-950/40 border border-emerald-800/40 rounded-xl p-3 text-xs">
              <span className="font-semibold text-emerald-300 block mb-2">
                ⚡ Akun Akses Cepat untuk Pengujian:
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillCredentials('admin', '12345678', 'admin')}
                  className="px-2.5 py-1.5 bg-emerald-800/60 hover:bg-emerald-700 text-white rounded-lg transition"
                >
                  Admin: admin
                </button>
                <button
                  type="button"
                  onClick={() => fillCredentials('ahmadfauzi', '12345678', 'guru')}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition"
                >
                  Guru: ahmadfauzi
                </button>
                <button
                  type="button"
                  onClick={() => fillCredentials('sitinurul', '12345678', 'guru')}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition"
                >
                  Guru: sitinurul
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Auth Card */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto">
            <div className="bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200/80 p-6 sm:p-8">
              {/* Brand Header for Mobile */}
              <div className="text-center pb-4 mb-4 border-b border-slate-100 lg:hidden">
                <img
                  src={MADRASAH_INFO.logoUrl}
                  alt="Logo"
                  className="w-12 h-12 mx-auto rounded-full mb-2"
                />
                <h2 className="font-bold text-slate-900 text-base">{MADRASAH_INFO.name}</h2>
                <p className="text-xs text-slate-500">{MADRASAH_INFO.subName}</p>
              </div>

              {/* Tabs Switcher */}
              <div className="grid grid-cols-3 p-1 bg-slate-100 rounded-xl mb-6 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('guru');
                    setErrorMessage('');
                  }}
                  className={`py-2 rounded-lg transition ${
                    activeTab === 'guru'
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Login Guru
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('admin');
                    setErrorMessage('');
                  }}
                  className={`py-2 rounded-lg transition ${
                    activeTab === 'admin'
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Login Admin
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('register');
                    setErrorMessage('');
                  }}
                  className={`py-2 rounded-lg transition ${
                    activeTab === 'register'
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Daftar Guru
                </button>
              </div>

              {/* Feedback Notifications */}
              {errorMessage && (
                <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-3.5 py-2.5 rounded-xl text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span className="leading-snug">{errorMessage}</span>
                </div>
              )}

              {successMessage && (
                <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 px-3.5 py-2.5 rounded-xl text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span className="leading-snug">{successMessage}</span>
                </div>
              )}

              {/* TAB 1: LOGIN GURU */}
              {activeTab === 'guru' && (
                <form onSubmit={handleGuruLogin} className="space-y-4">
                  <div className="text-center mb-4">
                    <h3 className="font-bold text-lg text-slate-900">Masuk Portal Guru</h3>
                    <p className="text-xs text-slate-500">
                      Gunakan username dan password akun guru Anda
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Username Guru
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="contoh: ahmadfauzi"
                        className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan password akun"
                        className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl text-sm transition shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <LogIn className="w-4 h-4" />
                    {loading ? 'Memverifikasi...' : 'Masuk sebagai Guru'}
                  </button>

                  <div className="text-center pt-2">
                    <span className="text-xs text-slate-500">Belum memiliki akun guru? </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('register')}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Daftar Baru
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 2: LOGIN ADMIN */}
              {activeTab === 'admin' && (
                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div className="text-center mb-4">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center mb-1">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-lg text-slate-900">Login Administrator</h3>
                    <p className="text-xs text-slate-500">
                      Akses penilai KPI, approval akun, dan verifikator madrasah
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Username Admin
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="admin"
                        className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Password Admin
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Default: 12345678"
                        className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-xl text-sm transition shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <LogIn className="w-4 h-4" />
                    {loading ? 'Memverifikasi...' : 'Masuk Dashboard Admin'}
                  </button>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs text-slate-600 text-center">
                    Default login admin: <code className="font-mono text-emerald-800 font-bold">admin</code> / <code className="font-mono text-emerald-800 font-bold">12345678</code>
                  </div>
                </form>
              )}

              {/* TAB 3: REGISTRASI GURU BARU */}
              {activeTab === 'register' && (
                <form onSubmit={handleRegister} className="space-y-3">
                  <div className="text-center mb-3">
                    <h3 className="font-bold text-base text-slate-900">Registrasi Akun Guru Baru</h3>
                    <p className="text-xs text-slate-500">
                      Akun akan diaktifkan setelah disetujui oleh admin madrasah
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Lengkap & Gelar *
                    </label>
                    <input
                      type="text"
                      required
                      value={regNama}
                      onChange={(e) => setRegNama(e.target.value)}
                      placeholder="contoh: Ahmad Syarif, S.Pd.I."
                      className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        NIP / NUPTK
                      </label>
                      <input
                        type="text"
                        value={regNip}
                        onChange={(e) => setRegNip(e.target.value)}
                        placeholder="Opsional jika belum ada"
                        className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        PIN Akses Cepat
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        value={regPin}
                        onChange={(e) => setRegPin(e.target.value)}
                        placeholder="4 angka (cth: 1234)"
                        className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mata Pelajaran Utama
                    </label>
                    <select
                      value={regMapel}
                      onChange={(e) => setRegMapel(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {MAPEL_OPTIONS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Username Unik *
                    </label>
                    <input
                      type="text"
                      required
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                      placeholder="huruf kecil, cth: ahmadsyarif"
                      className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Min 6 karakter"
                        className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Ulangi Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="Ketik ulang"
                        className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl text-xs transition shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    {loading ? 'Mendaftarkan...' : 'Kirim Pendaftaran Guru'}
                  </button>

                  <div className="text-center pt-1">
                    <span className="text-xs text-slate-500">Sudah punya akun? </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('guru')}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Masuk di sini
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-emerald-900/40 bg-slate-950/60 backdrop-blur-md px-6 py-3.5 text-center text-xs text-slate-400 space-y-1">
        <div>
          &copy; {new Date().getFullYear()} {MADRASAH_INFO.name} {MADRASAH_INFO.subName}. Sistem Terpadu Administrasi & KPI Guru Madrasah.
        </div>
        <div className="text-[11px] text-emerald-400 font-medium">
          Website Builder: <span className="text-white font-semibold">{MADRASAH_INFO.builder}</span>
        </div>
      </footer>
    </div>
  );
};

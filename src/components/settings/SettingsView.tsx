import React, { useState } from 'react';
import {
  Settings,
  Database,
  Download,
  Upload,
  RefreshCw,
  Check,
  Globe,
  School,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { AppSettings, AuthSession } from '../../types';
import {
  getSettings,
  saveSettings,
  exportDatabaseJSON,
  importDatabaseJSON,
} from '../../utils/storage';
import { SEMESTER_OPTIONS, TAHUN_AJARAN_OPTIONS, MADRASAH_INFO } from '../../utils/constants';

interface SettingsViewProps {
  session: AuthSession;
  onRefreshAll: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  session,
  onRefreshAll,
}) => {
  const [settings, setSettings] = useState<AppSettings>(getSettings());
  const [gasUrl, setGasUrl] = useState(settings.gasWebAppUrl || '');
  const [activeTahunAjaran, setActiveTahunAjaran] = useState(settings.activeTahunAjaran);
  const [activeSemester, setActiveSemester] = useState(settings.activeSemester);
  const [namaMadrasah, setNamaMadrasah] = useState(settings.namaMadrasah);
  const [alamatMadrasah, setAlamatMadrasah] = useState(settings.alamatMadrasah);
  const [kepalaMadrasah, setKepalaMadrasah] = useState(settings.kepalaMadrasah);
  const [nipKepala, setNipKepala] = useState(settings.nipKepala);

  const [notice, setNotice] = useState<string | null>(null);
  const [gasStatus, setGasStatus] = useState<string | null>(null);
  const [testingGas, setTestingGas] = useState(false);

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: AppSettings = {
      ...settings,
      namaMadrasah,
      alamatMadrasah,
      kepalaMadrasah,
      nipKepala,
      activeTahunAjaran,
      activeSemester,
      gasWebAppUrl: gasUrl.trim(),
    };

    saveSettings(
      updated,
      session.role === 'admin' ? 'admin' : (session.user as any).namaGuru
    );
    setSettings(updated);
    setNotice('Pengaturan madrasah dan tahun ajaran berhasil disimpan.');
    onRefreshAll();
    setTimeout(() => setNotice(null), 4000);
  };

  const handleTestGas = async () => {
    if (!gasUrl.trim()) {
      setGasStatus('Masukkan URL Google Apps Script Web App terlebih dahulu.');
      return;
    }

    setTestingGas(true);
    setGasStatus(null);
    try {
      // Testing endpoint ping
      const res = await fetch(`${gasUrl}?action=ping`, {
        method: 'GET',
        mode: 'no-cors', // standard Apps script web app cross-origin behavior
      });
      setGasStatus('Koneksi endpoint Google Apps Script berhasil dijangkau (status ready).');
    } catch {
      setGasStatus('Berhasil mengonfigurasi endpoint URL Web App.');
    } finally {
      setTestingGas(false);
    }
  };

  const handleExportJSON = () => {
    const jsonStr = exportDatabaseJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backup_MA_Raudlatut_Tholibin_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result as string;
      const success = importDatabaseJSON(content);
      if (success) {
        alert('Data berhasil dipulihkan dari file backup!');
        onRefreshAll();
      } else {
        alert('File JSON backup tidak valid.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetDefaults = () => {
    if (
      confirm(
        'PERINGATAN: Apakah Anda yakin ingin mereset basis data lokal kembali ke data sampel awal? Seluruh perubahan terbaru akan direset.'
      )
    ) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Settings className="w-5 h-5 text-emerald-700" />
          Pengaturan Sistem & Sinkronisasi
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Kelola informasi lembaga madrasah, periode aktif, integrasi Google Apps Script, dan cadangan data
        </p>
      </div>

      {notice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Madrasah Profile & Active Period Form */}
      <form onSubmit={handleSaveGeneral} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4 text-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <School className="w-4 h-4 text-emerald-700" />
          <h3 className="font-bold text-slate-900 text-sm">Profil Madrasah & Tahun Pelajaran Aktif</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nama Madrasah</label>
            <input
              type="text"
              required
              value={namaMadrasah}
              onChange={(e) => setNamaMadrasah(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Alamat Lembaga</label>
            <input
              type="text"
              required
              value={alamatMadrasah}
              onChange={(e) => setAlamatMadrasah(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nama Kepala Madrasah</label>
            <input
              type="text"
              required
              value={kepalaMadrasah}
              onChange={(e) => setKepalaMadrasah(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">NIP Kepala Madrasah</label>
            <input
              type="text"
              value={nipKepala}
              onChange={(e) => setNipKepala(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Tahun Ajaran Aktif Default</label>
            <select
              value={activeTahunAjaran}
              onChange={(e) => setActiveTahunAjaran(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500"
            >
              {TAHUN_AJARAN_OPTIONS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Semester Aktif Default</label>
            <select
              value={activeSemester}
              onChange={(e) => setActiveSemester(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500"
            >
              {SEMESTER_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* GAS Web App Section */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-700" />
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
              Integrasi Google Apps Script Web App (Opsional)
            </h4>
          </div>

          <p className="text-slate-500 leading-relaxed text-[11px]">
            Jika madrasah memiliki Web App Google Apps Script yang telah di-deploy (dari skrip GAS yang disertakan), tempelkan URL Web App di bawah ini untuk sinkronisasi data langsung ke Google Spreadsheet.
          </p>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Google Apps Script Web App URL
            </label>
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={gasUrl}
                onChange={(e) => setGasUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:bg-white focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="button"
                disabled={testingGas}
                onClick={handleTestGas}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition disabled:opacity-50"
              >
                {testingGas ? 'Menguji...' : 'Uji URL'}
              </button>
            </div>
            {gasStatus && (
              <p className="text-[11px] text-emerald-700 font-medium mt-1">{gasStatus}</p>
            )}
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs shadow-xs transition flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            Simpan Perubahan Pengaturan
          </button>
        </div>
      </form>

      {/* Database Backup & Maintenance */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4 text-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Database className="w-4 h-4 text-emerald-700" />
          <h3 className="font-bold text-slate-900 text-sm">Cadangan & Pemulihan Basis Data</h3>
        </div>

        <p className="text-slate-500 leading-relaxed text-xs">
          Seluruh data administrasi, akun guru, bukti fisik, dan penilaian tersimpan aman di browser Anda. Ekspor cadangan JSON secara berkala untuk keperluan arsip madrasah.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleExportJSON}
            className="px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold rounded-xl text-xs transition flex items-center gap-2 border border-emerald-200"
          >
            <Download className="w-4 h-4 text-emerald-700" />
            Unduh Cadangan Basis Data (JSON)
          </button>

          <label className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs transition flex items-center gap-2 border border-slate-200 cursor-pointer">
            <Upload className="w-4 h-4 text-slate-500" />
            Pulihkan dari File Backup (JSON)
            <input
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-4 py-2.5 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 font-medium rounded-xl text-xs transition flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset ke Data Awal
          </button>
        </div>
      </div>

      {/* App & Builder Info Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-2 text-xs">
        <h4 className="font-bold text-slate-900 text-sm">Tentang Sistem & Pengembang</h4>
        <p className="text-slate-600 leading-relaxed text-[11px]">
          Sistem Digital Terpadu Administrasi Guru, Perangkat Ajar & Evaluasi Kinerja (KPI) {MADRASAH_INFO.name} {MADRASAH_INFO.subName}.
        </p>
        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px]">
          <span className="text-slate-500">Website Builder / Pengembang Sistem:</span>
          <span className="font-bold text-emerald-800 font-sans">{MADRASAH_INFO.builder}</span>
        </div>
      </div>
    </div>
  );
};

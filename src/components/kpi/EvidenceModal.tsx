import React, { useState } from 'react';
import { X, Upload, Link as LinkIcon, Check, FileCheck, Trash2 } from 'lucide-react';
import { AuthSession, EvidenceKPI, FileAttachment, GuruUser } from '../../types';
import { KPI_AREAS, KPI_INSTRUMENTS, SEMESTER_OPTIONS, TAHUN_AJARAN_OPTIONS } from '../../utils/constants';
import { generateId } from '../../utils/crypto';
import { saveEvidence } from '../../utils/storage';

interface EvidenceModalProps {
  session: AuthSession;
  gurus: GuruUser[];
  activeTahunAjaran: string;
  activeSemester: string;
  existingEvidence?: EvidenceKPI | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const EvidenceModal: React.FC<EvidenceModalProps> = ({
  session,
  gurus,
  activeTahunAjaran,
  activeSemester,
  existingEvidence,
  onClose,
  onSuccess,
}) => {
  const currentGuruName =
    session.role === 'guru'
      ? (session.user as GuruUser).namaGuru
      : existingEvidence?.guru || gurus[0]?.namaGuru || '';

  const [guruName, setGuruName] = useState(currentGuruName);
  const [tahunAjaran, setTahunAjaran] = useState(existingEvidence?.tahunAjaran || activeTahunAjaran);
  const [periode, setPeriode] = useState(existingEvidence?.periode || activeSemester);
  const [instrumen, setInstrumen] = useState(existingEvidence?.instrumen || KPI_INSTRUMENTS[0]);
  const [areaKPI, setAreaKPI] = useState(existingEvidence?.areaKPI || KPI_AREAS[0].name);
  const [deskripsi, setDeskripsi] = useState(existingEvidence?.deskripsi || '');
  const [uploadUrl, setUploadUrl] = useState(existingEvidence?.uploadUrl || '');
  const [fileData, setFileData] = useState<FileAttachment | undefined>(existingEvidence?.fileData);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError('Ukuran berkas maksimal 10 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setFileData({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        base64,
        size: file.size,
      });
      setError('');
    };
    reader.onerror = () => {
      setError('Gagal membaca berkas.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deskripsi.trim()) {
      setError('Deskripsi berkas bukti fisik wajib diisi.');
      return;
    }
    if (!uploadUrl.trim() && !fileData) {
      setError('Harap lampirkan berkas langsung atau masukkan tautan Google Drive berkas.');
      return;
    }

    setLoading(true);
    try {
      const finalGuru = session.role === 'guru' ? (session.user as GuruUser).namaGuru : guruName;

      const item: EvidenceKPI = {
        id: existingEvidence?.id || generateId('ev'),
        timestamp: existingEvidence?.timestamp || new Date().toISOString(),
        periode,
        tahunAjaran,
        guru: finalGuru,
        instrumen,
        areaKPI,
        deskripsi: deskripsi.trim(),
        uploadUrl: uploadUrl.trim(),
        fileData,
        statusVerifikasi: existingEvidence?.statusVerifikasi || 'BELUM DIVERIFIKASI',
        catatanVerifikator: existingEvidence?.catatanVerifikator || '',
        verifiedAt: existingEvidence?.verifiedAt,
      };

      saveEvidence(item);
      onSuccess();
    } catch {
      setError('Gagal menyimpan bukti fisik.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              {existingEvidence ? 'Perbarui Bukti Fisik KPI' : 'Unggah Bukti Fisik (Evidence) KPI'}
            </h3>
            <p className="text-xs text-slate-500">Kelengkapan 11 instrumen penilaian kinerja madrasah</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-xl text-xs">
              {error}
            </div>
          )}

          {/* Academic Period Selector */}
          <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tahun Ajaran</label>
              <select
                value={tahunAjaran}
                onChange={(e) => setTahunAjaran(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
              >
                {TAHUN_AJARAN_OPTIONS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Periode Semester</label>
              <select
                value={periode}
                onChange={(e) => setPeriode(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
              >
                {SEMESTER_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Guru Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Guru Pendidik</label>
            {session.role === 'admin' ? (
              <select
                value={guruName}
                onChange={(e) => setGuruName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {gurus
                  .filter((g) => g.status === 'Aktif')
                  .map((g) => (
                    <option key={g.id} value={g.namaGuru}>
                      {g.namaGuru} ({g.mataPelajaran})
                    </option>
                  ))}
              </select>
            ) : (
              <input
                type="text"
                disabled
                value={currentGuruName}
                className="w-full px-3 py-2 text-xs bg-slate-100 border border-slate-200 rounded-xl text-slate-700 font-medium"
              />
            )}
          </div>

          {/* Instrumen KPI */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Instrumen Bukti Fisik KPI (11 Instrumen) *
            </label>
            <select
              value={instrumen}
              onChange={(e) => setInstrumen(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {KPI_INSTRUMENTS.map((inst, idx) => (
                <option key={inst} value={inst}>
                  {idx + 1}. {inst}
                </option>
              ))}
            </select>
          </div>

          {/* Area KPI */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Area Kinerja KPI (7 Area)
            </label>
            <select
              value={areaKPI}
              onChange={(e) => setAreaKPI(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {KPI_AREAS.map((a) => (
                <option key={a.name} value={a.name}>
                  {a.name} (Bobot: {a.weight}%)
                </option>
              ))}
            </select>
          </div>

          {/* Deskripsi */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Deskripsi Berkas / Dokumen *
            </label>
            <textarea
              required
              rows={2}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Jelaskan isi bukti dokumen yang diunggah..."
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* File Link (Google Drive / Cloud) */}
          <div>
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
              <span className="font-semibold">Tautan Google Drive Dokumen</span>
              <span className="text-slate-400 font-mono text-[11px]">Opsional</span>
            </div>
            <div className="relative">
              <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={uploadUrl}
                onChange={(e) => setUploadUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Direct File Upload */}
          <div>
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
              <span className="font-semibold">Unggah Berkas Langsung (PDF, DOCX, Foto)</span>
              <span className="text-slate-400 font-mono text-[11px]">Maks 10MB</span>
            </div>

            {fileData ? (
              <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                <div className="flex items-center gap-2 overflow-hidden">
                  <FileCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <div className="truncate">
                    <span className="font-semibold text-slate-900 block truncate">
                      {fileData.name}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {fileData.size ? `${Math.round(fileData.size / 1024)} KB` : 'Berkas Tersimpan'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFileData(undefined)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-white transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl cursor-pointer bg-slate-50 hover:bg-emerald-50/30 transition">
                <Upload className="w-6 h-6 text-slate-400 mb-1" />
                <span className="text-xs font-semibold text-slate-700">
                  Pilih berkas bukti fisik (Evidence)
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5">
                  PDF, Word, Excel, Gambar (JPG/PNG)
                </span>
                <input
                  type="file"
                  onChange={handleFileUpload}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png"
                />
              </label>
            )}
          </div>

          {/* Submit Buttons */}
          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              {loading ? 'Menyimpan...' : 'Simpan Bukti Fisik'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

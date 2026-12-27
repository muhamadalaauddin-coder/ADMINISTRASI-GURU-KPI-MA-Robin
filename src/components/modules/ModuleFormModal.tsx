import React, { useState } from 'react';
import {
  X,
  Upload,
  Link as LinkIcon,
  Check,
  FileCheck,
  Trash2,
} from 'lucide-react';
import {
  AuthSession,
  FileAttachment,
  GuruUser,
  ModuleDefinition,
  ModuleRecord,
} from '../../types';
import {
  KELAS_OPTIONS,
  JURUSAN_OPTIONS,
  MAPEL_OPTIONS,
  SEMESTER_OPTIONS,
  TAHUN_AJARAN_OPTIONS,
} from '../../utils/constants';
import { generateId } from '../../utils/crypto';
import { saveModuleRecord } from '../../utils/storage';

interface ModuleFormModalProps {
  module: ModuleDefinition;
  session: AuthSession;
  gurus: GuruUser[];
  activeTahunAjaran: string;
  activeSemester: string;
  existingRecord?: ModuleRecord | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const ModuleFormModal: React.FC<ModuleFormModalProps> = ({
  module,
  session,
  gurus,
  activeTahunAjaran,
  activeSemester,
  existingRecord,
  onClose,
  onSuccess,
}) => {
  // Determine initial Guru
  const currentGuruName =
    session.role === 'guru'
      ? (session.user as GuruUser).namaGuru
      : existingRecord?.guru || (gurus[0]?.namaGuru ?? '');

  const [guruName, setGuruName] = useState(
    existingRecord ? existingRecord.guru : currentGuruName
  );
  const [tahunAjaran, setTahunAjaran] = useState(
    existingRecord ? existingRecord.tahunAjaran : activeTahunAjaran
  );
  const [periode, setPeriode] = useState(
    existingRecord ? existingRecord.periode : activeSemester
  );

  // Dynamic field values
  const [fieldValues, setFieldValues] = useState<Record<string, any>>(() => {
    if (existingRecord?.data) return { ...existingRecord.data };
    const initial: Record<string, any> = {};
    module.fields.forEach((f) => {
      if (f === 'Guru') initial[f] = currentGuruName;
      else if (f === 'Mata Pelajaran' || f === 'Mapel') {
        initial[f] =
          session.role === 'guru'
            ? (session.user as GuruUser).mataPelajaran
            : MAPEL_OPTIONS[0];
      } else if (f === 'Kelas') initial[f] = KELAS_OPTIONS[0];
      else if (f === 'Jurusan') initial[f] = JURUSAN_OPTIONS[0];
      else if (f === 'Semester') initial[f] = activeSemester;
      else if (f === 'Tanggal') initial[f] = new Date().toISOString().split('T')[0];
      else if (f === 'Keterangan' && module.key === 'Absensi') initial[f] = 'Hadir';
      else initial[f] = '';
    });
    return initial;
  });

  const [fileLink, setFileLink] = useState(existingRecord?.fileUrl || '');
  const [fileAttachment, setFileAttachment] = useState<FileAttachment | undefined>(
    existingRecord?.fileData
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFieldChange = (key: string, val: any) => {
    setFieldValues((prev) => ({ ...prev, [key]: val }));
  };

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
      setFileAttachment({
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
    setError('');

    // Ensure Guru name
    const finalGuru = session.role === 'guru' ? (session.user as GuruUser).namaGuru : guruName;

    const dataObj = { ...fieldValues };
    if (module.fields.includes('Guru')) dataObj.Guru = finalGuru;
    if (module.fields.includes('File/Link')) dataObj['File/Link'] = fileLink;
    if (module.fields.includes('Upload')) dataObj.Upload = fileAttachment?.name || fileLink;

    setLoading(true);
    try {
      const record: ModuleRecord = {
        id: existingRecord ? existingRecord.id : generateId('mod'),
        moduleKey: module.key,
        timestamp: existingRecord ? existingRecord.timestamp : new Date().toISOString(),
        tahunAjaran,
        periode,
        guru: finalGuru,
        data: dataObj,
        fileUrl: fileLink,
        fileData: fileAttachment,
      };

      saveModuleRecord(record);
      onSuccess();
    } catch {
      setError('Gagal menyimpan data.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              {existingRecord ? 'Edit Berkas' : 'Tambah Berkas Baru'} · {module.name}
            </h3>
            <p className="text-xs text-slate-500">{module.title}</p>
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

          {/* Guru Selector (if Admin or field has Guru) */}
          {module.fields.includes('Guru') && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Guru Pendidik</label>
              {session.role === 'admin' ? (
                <select
                  value={guruName}
                  onChange={(e) => {
                    setGuruName(e.target.value);
                    handleFieldChange('Guru', e.target.value);
                  }}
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
          )}

          {/* Dynamic Module Fields */}
          {module.fields
            .filter((f) => !['Guru', 'File/Link', 'Upload'].includes(f))
            .map((field) => {
              if (field === 'Mata Pelajaran' || field === 'Mapel') {
                return (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mata Pelajaran
                    </label>
                    <select
                      value={fieldValues[field] || MAPEL_OPTIONS[0]}
                      onChange={(e) => handleFieldChange(field, e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {MAPEL_OPTIONS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (field === 'Kelas') {
                return (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kelas & Tingkat
                    </label>
                    <select
                      value={fieldValues[field] || KELAS_OPTIONS[0]}
                      onChange={(e) => handleFieldChange(field, e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {KELAS_OPTIONS.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (field === 'Jurusan') {
                return (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Jurusan
                    </label>
                    <select
                      value={fieldValues[field] || JURUSAN_OPTIONS[0]}
                      onChange={(e) => handleFieldChange(field, e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {JURUSAN_OPTIONS.map((j) => (
                        <option key={j} value={j}>
                          {j}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (field === 'Semester') {
                return (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Semester
                    </label>
                    <select
                      value={fieldValues[field] || SEMESTER_OPTIONS[0]}
                      onChange={(e) => handleFieldChange(field, e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {SEMESTER_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (field === 'Tanggal') {
                return (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Tanggal Berkas / Kegiatan
                    </label>
                    <input
                      type="date"
                      value={fieldValues[field] || ''}
                      onChange={(e) => handleFieldChange(field, e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                );
              }

              if (field === 'Tujuan Pembelajaran' || field === 'Tujuan' || field === 'Deskripsi') {
                return (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {field}
                    </label>
                    <textarea
                      rows={2}
                      value={fieldValues[field] || ''}
                      onChange={(e) => handleFieldChange(field, e.target.value)}
                      placeholder={`Rincian ${field.toLowerCase()}...`}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                );
              }

              if (field === 'Keterangan' && module.key === 'Absensi') {
                return (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Keterangan Kehadiran
                    </label>
                    <select
                      value={fieldValues[field] || 'Hadir'}
                      onChange={(e) => handleFieldChange(field, e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="Hadir">Hadir</option>
                      <option value="Sakit">Sakit</option>
                      <option value="Izin">Izin</option>
                      <option value="Alfa">Alfa (Tanpa Keterangan)</option>
                    </select>
                  </div>
                );
              }

              return (
                <div key={field}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{field}</label>
                  <input
                    type="text"
                    value={fieldValues[field] || ''}
                    onChange={(e) => handleFieldChange(field, e.target.value)}
                    placeholder={`Masukkan ${field.toLowerCase()}...`}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              );
            })}

          {/* File Link Section (Google Drive / Cloud Link) */}
          {(module.fields.includes('File/Link') || module.fields.includes('Upload')) && (
            <div className="space-y-3 pt-2 border-t border-slate-200">
              <label className="block text-xs font-bold text-slate-800">
                Lampiran Berkas / Tautan Dokumen
              </label>

              {/* URL Input */}
              <div>
                <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                  <span>Tautan Google Drive / Berkas Online</span>
                  <span className="text-slate-400 font-mono text-[11px]">Opsional</span>
                </div>
                <div className="relative">
                  <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={fileLink}
                    onChange={(e) => setFileLink(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Direct File Upload */}
              <div>
                <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                  <span>Unggah Berkas Langsung (PDF, DOCX, Foto)</span>
                  <span className="text-slate-400 font-mono text-[11px]">Maks 10MB</span>
                </div>

                {fileAttachment ? (
                  <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <FileCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                      <div className="truncate">
                        <span className="font-semibold text-slate-900 block truncate">
                          {fileAttachment.name}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {fileAttachment.size
                            ? `${Math.round(fileAttachment.size / 1024)} KB`
                            : 'Berkas Tersimpan'}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFileAttachment(undefined)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-white transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl cursor-pointer bg-slate-50 hover:bg-emerald-50/30 transition">
                    <Upload className="w-6 h-6 text-slate-400 mb-1" />
                    <span className="text-xs font-semibold text-slate-700">
                      Klik untuk memilih berkas dari komputer/HP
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
            </div>
          )}

          {/* Footer Submit */}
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
              {loading ? 'Menyimpan...' : 'Simpan Data Berkas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

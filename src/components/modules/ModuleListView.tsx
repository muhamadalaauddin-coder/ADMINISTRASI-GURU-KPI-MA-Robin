import React, { useState } from 'react';
import {
  Plus,
  Search,
  Download,
  Printer,
  FileText,
  ExternalLink,
  Edit2,
  Trash2,
  Filter,
  FileCheck2,
} from 'lucide-react';
import {
  AuthSession,
  GuruUser,
  ModuleDefinition,
  ModuleRecord,
} from '../../types';
import {
  getModuleRecords,
  deleteModuleRecord,
  getGurus,
} from '../../utils/storage';
import {
  SEMESTER_OPTIONS,
  TAHUN_AJARAN_OPTIONS,
} from '../../utils/constants';
import { ModuleFormModal } from './ModuleFormModal';
import { DocumentPreviewModal } from './DocumentPreviewModal';

interface ModuleListViewProps {
  module: ModuleDefinition;
  session: AuthSession;
  activeTahunAjaran: string;
  activeSemester: string;
}

export const ModuleListView: React.FC<ModuleListViewProps> = ({
  module,
  session,
  activeTahunAjaran,
  activeSemester,
}) => {
  const [records, setRecords] = useState<ModuleRecord[]>(() =>
    getModuleRecords(module.key)
  );
  const [gurus] = useState<GuruUser[]>(getGurus());

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGuru, setFilterGuru] = useState<string>('all');
  const [filterTahun, setFilterTahun] = useState<string>(activeTahunAjaran);
  const [filterSemester, setFilterSemester] = useState<string>(activeSemester);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ModuleRecord | null>(null);
  const [previewDoc, setPreviewDoc] = useState<{
    title: string;
    fileData?: any;
    fileUrl?: string;
  } | null>(null);

  const refreshData = () => {
    setRecords(getModuleRecords(module.key));
  };

  // Filter logic
  const filteredRecords = records.filter((r) => {
    // Role check: if guru, can see all or only own depending on privacy
    // For administration, teachers can see all peers or filter by their own
    const matchesGuru =
      filterGuru === 'all' || r.guru.toLowerCase() === filterGuru.toLowerCase();
    const matchesTahun = filterTahun === 'all' || r.tahunAjaran === filterTahun;
    const matchesSemester =
      filterSemester === 'all' || r.periode === filterSemester;

    // Search across all data fields
    const searchStr = `${r.guru} ${Object.values(r.data).join(' ')}`.toLowerCase();
    const matchesSearch = searchStr.includes(searchTerm.toLowerCase());

    return matchesGuru && matchesTahun && matchesSemester && matchesSearch;
  });

  const handleDelete = (record: ModuleRecord) => {
    const canDelete =
      session.role === 'admin' ||
      (session.user as GuruUser).namaGuru === record.guru;

    if (!canDelete) {
      alert('Anda hanya dapat menghapus data yang Anda unggah sendiri.');
      return;
    }

    if (confirm(`Hapus berkas ini dari daftar ${module.name}?`)) {
      deleteModuleRecord(
        record.id,
        session.role === 'admin'
          ? 'admin'
          : (session.user as GuruUser).namaGuru
      );
      refreshData();
    }
  };

  const handleEdit = (record: ModuleRecord) => {
    const canEdit =
      session.role === 'admin' ||
      (session.user as GuruUser).namaGuru === record.guru;

    if (!canEdit) {
      alert('Anda hanya dapat mengubah data yang Anda unggah sendiri.');
      return;
    }

    setEditingRecord(record);
    setIsFormOpen(true);
  };

  // CSV Export
  const handleExportCSV = () => {
    if (filteredRecords.length === 0) {
      alert('Tidak ada data untuk diekspor.');
      return;
    }

    const headers = ['Timestamp', 'Tahun Ajaran', 'Periode', ...module.fields];
    const rows = filteredRecords.map((r) => [
      new Date(r.timestamp).toLocaleString('id-ID'),
      r.tahunAjaran,
      r.periode,
      ...module.fields.map((f) => {
        const val = r.data[f] || (f === 'Guru' ? r.guru : '');
        return `"${String(val).replace(/"/g, '""')}"`;
      }),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `${module.key}_MA_Robin_${filterTahun.replace('/', '-')}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Modals */}
      {isFormOpen && (
        <ModuleFormModal
          module={module}
          session={session}
          gurus={gurus}
          activeTahunAjaran={activeTahunAjaran}
          activeSemester={activeSemester}
          existingRecord={editingRecord}
          onClose={() => {
            setIsFormOpen(false);
            setEditingRecord(null);
          }}
          onSuccess={() => {
            setIsFormOpen(false);
            setEditingRecord(null);
            refreshData();
          }}
        />
      )}

      {previewDoc && (
        <DocumentPreviewModal
          title={previewDoc.title}
          fileData={previewDoc.fileData}
          fileUrl={previewDoc.fileUrl}
          onClose={() => setPreviewDoc(null)}
        />
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 no-print">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              {module.name}
            </h2>
            <span className="text-xs text-slate-400 font-mono">({module.sheet})</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{module.description}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            Ekspor CSV
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-xs"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            Cetak
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingRecord(null);
              setIsFormOpen(true);
            }}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Unggah Berkas Baru
          </button>
        </div>
      </div>

      {/* Print-only Header */}
      <div className="hidden print-only mb-6 text-center border-b pb-4">
        <h1 className="text-lg font-bold">MA RAUDLATUT THOLIBIN PAKIS - TAYU - PATI</h1>
        <h2 className="text-sm font-semibold">{module.title}</h2>
        <p className="text-xs text-slate-500">
          Tahun Ajaran: {filterTahun} · Periode: {filterSemester}
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs no-print">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 text-slate-500 mr-1">
            <Filter className="w-3.5 h-3.5" />
            <span className="font-semibold">Filter:</span>
          </div>

          {/* Guru Filter */}
          <select
            value={filterGuru}
            onChange={(e) => setFilterGuru(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">Semua Guru</option>
            {gurus.map((g) => (
              <option key={g.id} value={g.namaGuru}>
                {g.namaGuru}
              </option>
            ))}
          </select>

          {/* Tahun Ajaran */}
          <select
            value={filterTahun}
            onChange={(e) => setFilterTahun(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">Semua Tahun</option>
            {TAHUN_AJARAN_OPTIONS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          {/* Semester */}
          <select
            value={filterSemester}
            onChange={(e) => setFilterSemester(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">Semua Semester</option>
            {SEMESTER_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Search */}
        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari rincian berkas..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Main Records Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">No</th>
                <th className="py-3 px-4">Waktu & Periode</th>
                {module.fields.includes('Guru') && <th className="py-3 px-4">Guru</th>}
                {module.fields
                  .filter((f) => !['Guru', 'File/Link', 'Upload'].includes(f))
                  .map((field) => (
                    <th key={field} className="py-3 px-4">
                      {field}
                    </th>
                  ))}
                <th className="py-3 px-4">Berkas / Evidence</th>
                <th className="py-3 px-4 text-right no-print">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={module.fields.length + 3}
                    className="py-10 text-center text-slate-400"
                  >
                    <FileCheck2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="font-medium text-slate-600">Belum ada data pada modul ini</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Klik tombol &ldquo;Unggah Berkas Baru&rdquo; untuk menambahkan berkas perangkat ajar.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record, index) => {
                  const hasAttachment = Boolean(record.fileData);
                  const hasLink = Boolean(record.fileUrl);

                  return (
                    <tr key={record.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 text-slate-400 font-mono">{index + 1}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800">
                          {record.periode}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {record.tahunAjaran} ·{' '}
                          {new Date(record.timestamp).toLocaleDateString('id-ID')}
                        </div>
                      </td>

                      {module.fields.includes('Guru') && (
                        <td className="py-3 px-4 font-semibold text-slate-900">
                          {record.guru}
                        </td>
                      )}

                      {/* Dynamic Field Values */}
                      {module.fields
                        .filter((f) => !['Guru', 'File/Link', 'Upload'].includes(f))
                        .map((f) => (
                          <td key={f} className="py-3 px-4 text-slate-700">
                            {f === 'Keterangan' && module.key === 'Absensi' ? (
                              <span
                                className={`px-2 py-0.5 rounded-md font-semibold text-[11px] ${
                                  record.data[f] === 'Hadir'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : record.data[f] === 'Sakit'
                                    ? 'bg-amber-50 text-amber-700'
                                    : record.data[f] === 'Izin'
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'bg-rose-50 text-rose-700'
                                }`}
                              >
                                {record.data[f] || 'Hadir'}
                              </span>
                            ) : (
                              <span className="line-clamp-2">{record.data[f] || '-'}</span>
                            )}
                          </td>
                        ))}

                      {/* Evidence / Files */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {hasAttachment && (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewDoc({
                                  title: `${module.name} - ${record.guru}`,
                                  fileData: record.fileData,
                                  fileUrl: record.fileUrl,
                                })
                              }
                              className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition"
                            >
                              <FileText className="w-3 h-3 text-emerald-600" />
                              Lihat Berkas
                            </button>
                          )}

                          {hasLink && (
                            <a
                              href={record.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition"
                            >
                              <ExternalLink className="w-3 h-3 text-slate-500" />
                              Link Drive
                            </a>
                          )}

                          {!hasAttachment && !hasLink && (
                            <span className="text-slate-400 text-[11px] italic">Tidak ada berkas</span>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right no-print">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(record)}
                            className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition"
                            title="Edit Berkas"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(record)}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Hapus Berkas"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

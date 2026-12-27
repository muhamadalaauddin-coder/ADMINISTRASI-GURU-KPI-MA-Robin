import React, { useState } from 'react';
import {
  FileCheck2,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  FileText,
  Trash2,
  ShieldCheck,
  Award,
} from 'lucide-react';
import { AuthSession, EvidenceKPI, GuruUser } from '../../types';
import { KPI_INSTRUMENTS, SEMESTER_OPTIONS, TAHUN_AJARAN_OPTIONS } from '../../utils/constants';
import { getEvidenceList, deleteEvidenceItem, getGurus } from '../../utils/storage';
import { EvidenceModal } from './EvidenceModal';
import { EvidenceVerificationModal } from './EvidenceVerificationModal';
import { DocumentPreviewModal } from '../modules/DocumentPreviewModal';

interface EvidenceManagerProps {
  session: AuthSession;
  activeTahunAjaran: string;
  activeSemester: string;
}

export const EvidenceManager: React.FC<EvidenceManagerProps> = ({
  session,
  activeTahunAjaran,
  activeSemester,
}) => {
  const [evidenceList, setEvidenceList] = useState<EvidenceKPI[]>(() =>
    getEvidenceList()
  );
  const [gurus] = useState<GuruUser[]>(getGurus());

  // Filters
  const [filterGuru, setFilterGuru] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterTahun, setFilterTahun] = useState<string>(activeTahunAjaran);
  const [filterSemester, setFilterSemester] = useState<string>(activeSemester);
  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [verifyingItem, setVerifyingItem] = useState<EvidenceKPI | null>(null);
  const [previewDoc, setPreviewDoc] = useState<{
    title: string;
    fileData?: any;
    fileUrl?: string;
  } | null>(null);

  const refreshData = () => {
    setEvidenceList(getEvidenceList());
  };

  const filteredEvidence = evidenceList.filter((e) => {
    const matchesGuru =
      filterGuru === 'all' || e.guru.toLowerCase() === filterGuru.toLowerCase();
    const matchesStatus =
      filterStatus === 'all' || e.statusVerifikasi === filterStatus;
    const matchesTahun = filterTahun === 'all' || e.tahunAjaran === filterTahun;
    const matchesSemester =
      filterSemester === 'all' || e.periode === filterSemester;

    const searchStr = `${e.guru} ${e.instrumen} ${e.areaKPI} ${e.deskripsi} ${e.catatanVerifikator}`.toLowerCase();
    const matchesSearch = searchStr.includes(searchTerm.toLowerCase());

    return matchesGuru && matchesStatus && matchesTahun && matchesSemester && matchesSearch;
  });

  const handleDelete = (item: EvidenceKPI) => {
    const canDelete =
      session.role === 'admin' ||
      (session.user as GuruUser).namaGuru === item.guru;

    if (!canDelete) {
      alert('Anda hanya dapat menghapus bukti fisik milik Anda sendiri.');
      return;
    }

    if (confirm(`Hapus bukti fisik untuk instrumen "${item.instrumen}"?`)) {
      deleteEvidenceItem(
        item.id,
        session.role === 'admin'
          ? 'admin'
          : (session.user as GuruUser).namaGuru
      );
      refreshData();
    }
  };

  // Hitung persentase kelengkapan untuk guru yang sedang aktif
  const currentGuruFilter =
    session.role === 'guru'
      ? (session.user as GuruUser).namaGuru
      : filterGuru !== 'all'
      ? filterGuru
      : null;

  const verifiedInstrumentsCount = currentGuruFilter
    ? new Set(
        evidenceList
          .filter(
            (e) =>
              e.guru === currentGuruFilter &&
              e.statusVerifikasi === 'TERVERIFIKASI' &&
              (filterTahun === 'all' || e.tahunAjaran === filterTahun) &&
              (filterSemester === 'all' || e.periode === filterSemester)
          )
          .map((e) => e.instrumen)
      ).size
    : 0;

  const completenessPercent = Math.min(
    100,
    Math.round((verifiedInstrumentsCount / KPI_INSTRUMENTS.length) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Modals */}
      {isAddOpen && (
        <EvidenceModal
          session={session}
          gurus={gurus}
          activeTahunAjaran={activeTahunAjaran}
          activeSemester={activeSemester}
          onClose={() => setIsAddOpen(false)}
          onSuccess={() => {
            setIsAddOpen(false);
            refreshData();
          }}
        />
      )}

      {verifyingItem && (
        <EvidenceVerificationModal
          evidence={verifyingItem}
          verifier={
            session.role === 'admin'
              ? 'Administrator'
              : (session.user as GuruUser).namaGuru
          }
          onClose={() => setVerifyingItem(null)}
          onSuccess={() => {
            setVerifyingItem(null);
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

      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-emerald-700" />
            Bukti Fisik (Evidence) 11 Instrumen KPI
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pusat unggah dan verifikasi instrumen portofolio kinerja pendidik madrasah
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Unggah Bukti Fisik Baru
        </button>
      </div>

      {/* Completeness Card if Guru or Filtered Guru */}
      {currentGuruFilter && (
        <div className="bg-emerald-950 text-white rounded-2xl p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-yellow-400" />
              <span className="text-xs text-emerald-300 font-semibold uppercase tracking-wider">
                Kelengkapan Evidence: {currentGuruFilter}
              </span>
            </div>
            <h3 className="text-base font-bold text-white">
              {verifiedInstrumentsCount} dari {KPI_INSTRUMENTS.length} Instrumen Terverifikasi
            </h3>
            <p className="text-xs text-emerald-200/80">
              Setiap instrumen yang terverifikasi berkontribusi langsung pada perhitungan penilaian skor KPI semester madrasah.
            </p>
          </div>

          <div className="w-full md:w-48 bg-emerald-900/80 p-3 rounded-xl border border-emerald-800 text-center">
            <span className="text-2xl font-extrabold text-yellow-400 font-mono">
              {completenessPercent}%
            </span>
            <div className="w-full bg-emerald-950 rounded-full h-2 mt-1.5 overflow-hidden">
              <div
                className="bg-yellow-400 h-2 rounded-full transition-all duration-500"
                style={{ width: `${completenessPercent}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 text-slate-500 mr-1">
            <Filter className="w-3.5 h-3.5" />
            <span className="font-semibold">Filter:</span>
          </div>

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

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">Semua Status</option>
            <option value="TERVERIFIKASI">Terverifikasi</option>
            <option value="PERLU REVISI">Perlu Revisi</option>
            <option value="BELUM DIVERIFIKASI">Belum Diverifikasi</option>
          </select>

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
            placeholder="Cari instrumen / nama..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Main Evidence Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">No</th>
                <th className="py-3 px-4">Guru & Periode</th>
                <th className="py-3 px-4">Instrumen KPI & Area</th>
                <th className="py-3 px-4">Deskripsi Bukti Fisik</th>
                <th className="py-3 px-4">Dokumen</th>
                <th className="py-3 px-4">Status & Catatan Verifikator</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEvidence.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    <FileCheck2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="font-medium text-slate-600">Belum ada bukti fisik KPI yang cocok</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Klik &ldquo;Unggah Bukti Fisik Baru&rdquo; untuk mengirimkan dokumen instrumen Anda.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredEvidence.map((item, index) => {
                  const hasAttachment = Boolean(item.fileData);
                  const hasLink = Boolean(item.uploadUrl);

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 text-slate-400 font-mono">{index + 1}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{item.guru}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {item.periode} · {item.tahunAjaran}
                        </div>
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-medium text-slate-800 line-clamp-2">
                          {item.instrumen}
                        </div>
                        <div className="text-[11px] text-emerald-800 font-semibold mt-0.5">
                          {item.areaKPI}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 max-w-xs">
                        <span className="line-clamp-2">{item.deskripsi}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {hasAttachment && (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewDoc({
                                  title: `${item.instrumen} - ${item.guru}`,
                                  fileData: item.fileData,
                                  fileUrl: item.uploadUrl,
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
                              href={item.uploadUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition"
                            >
                              <ExternalLink className="w-3 h-3 text-slate-500" />
                              Link Drive
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              item.statusVerifikasi === 'TERVERIFIKASI'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : item.statusVerifikasi === 'PERLU REVISI'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            {item.statusVerifikasi === 'TERVERIFIKASI' && (
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            )}
                            {item.statusVerifikasi === 'PERLU REVISI' && (
                              <AlertCircle className="w-3 h-3 text-amber-600" />
                            )}
                            {item.statusVerifikasi === 'BELUM DIVERIFIKASI' && (
                              <Clock className="w-3 h-3 text-slate-500" />
                            )}
                            {item.statusVerifikasi}
                          </span>

                          {item.catatanVerifikator && (
                            <p className="text-[11px] text-slate-500 italic line-clamp-2">
                              &ldquo;{item.catatanVerifikator}&rdquo;
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {session.role === 'admin' && (
                            <button
                              type="button"
                              onClick={() => setVerifyingItem(item)}
                              className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-xs font-semibold flex items-center gap-1 transition"
                              title="Verifikasi status dokumen"
                            >
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                              Verifikasi
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Hapus bukti fisik"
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

import React, { useState } from 'react';
import {
  Trophy,
  Medal,
  Award,
  Filter,
  Plus,
  Printer,
  Sparkles,
  FileCheck,
} from 'lucide-react';
import { AuthSession, GuruUser, RankingItem } from '../../types';
import { SEMESTER_OPTIONS, TAHUN_AJARAN_OPTIONS } from '../../utils/constants';
import { getRankingGuru, getGurus } from '../../utils/storage';
import { KpiAssessmentModal } from './KpiAssessmentModal';

interface RankingViewProps {
  session: AuthSession;
  activeTahunAjaran: string;
  activeSemester: string;
}

export const RankingView: React.FC<RankingViewProps> = ({
  session,
  activeTahunAjaran,
  activeSemester,
}) => {
  const [tahunAjaran, setTahunAjaran] = useState(activeTahunAjaran);
  const [periode, setPeriode] = useState(activeSemester);
  const [isAssessmentOpen, setIsAssessmentOpen] = useState(false);
  const [gurus] = useState<GuruUser[]>(getGurus());

  const rankings: RankingItem[] = getRankingGuru(periode, tahunAjaran);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Assessment Modal */}
      {isAssessmentOpen && (
        <KpiAssessmentModal
          gurus={gurus}
          activeTahunAjaran={tahunAjaran}
          activeSemester={periode}
          verifier={
            session.role === 'admin'
              ? 'Administrator'
              : (session.user as GuruUser).namaGuru
          }
          onClose={() => setIsAssessmentOpen(false)}
          onSuccess={() => {
            setIsAssessmentOpen(false);
          }}
        />
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 no-print">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            Papan Peringkat & Monitoring Kinerja Guru
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Rekapitulasi capaian KPI individual pendidik semester berjalan MA Raudlatut Tholibin
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-xs"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            Cetak Rekap Ranking
          </button>

          {session.role === 'admin' && (
            <button
              type="button"
              onClick={() => setIsAssessmentOpen(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Input Penilaian KPI Guru
            </button>
          )}
        </div>
      </div>

      {/* Filter Period */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs no-print">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            <span className="font-semibold">Periode Penilaian:</span>
          </div>

          <select
            value={tahunAjaran}
            onChange={(e) => setTahunAjaran(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:ring-2 focus:ring-emerald-500"
          >
            {TAHUN_AJARAN_OPTIONS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <select
            value={periode}
            onChange={(e) => setPeriode(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:ring-2 focus:ring-emerald-500"
          >
            {SEMESTER_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="text-slate-500 text-xs">
          Total Pendidik Dinilai: <strong className="text-slate-800">{rankings.length} Guru</strong>
        </div>
      </div>

      {/* Top 3 Podium Highlights */}
      {rankings.length >= 2 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 no-print">
          {/* Rank 2 */}
          {rankings[1] && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between order-2 md:order-1">
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-1 bg-slate-100 text-slate-700 font-bold rounded-lg text-xs font-mono">
                  #2 Peringkat 2
                </span>
                <Medal className="w-6 h-6 text-slate-400" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm line-clamp-1">
                  {rankings[1].guru}
                </h4>
                <p className="text-xs text-slate-500">Predikat: {rankings[1].predikat}</p>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Skor Akhir KPI</span>
                <span className="font-extrabold text-slate-800 font-mono text-base">
                  {rankings[1].nilaiKPI.toFixed(1)}
                </span>
              </div>
            </div>
          )}

          {/* Rank 1 */}
          {rankings[0] && (
            <div className="bg-linear-to-b from-amber-50 to-white border-2 border-amber-300 rounded-2xl p-5 shadow-sm flex flex-col justify-between order-1 md:order-2">
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-1 bg-amber-500 text-white font-bold rounded-lg text-xs font-mono flex items-center gap-1 shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-200" />
                  #1 Peringkat 1
                </span>
                <Trophy className="w-7 h-7 text-amber-500" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base line-clamp-1">
                  {rankings[0].guru}
                </h4>
                <p className="text-xs text-amber-800 font-medium">
                  Predikat: {rankings[0].predikat}
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-amber-200/60 flex items-center justify-between text-xs">
                <span className="text-amber-900 font-semibold">Skor Tertinggi KPI</span>
                <span className="font-extrabold text-amber-600 font-mono text-xl">
                  {rankings[0].nilaiKPI.toFixed(1)}
                </span>
              </div>
            </div>
          )}

          {/* Rank 3 */}
          {rankings[2] && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between order-3">
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-1 bg-amber-100 text-amber-800 font-bold rounded-lg text-xs font-mono">
                  #3 Peringkat 3
                </span>
                <Medal className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm line-clamp-1">
                  {rankings[2].guru}
                </h4>
                <p className="text-xs text-slate-500">Predikat: {rankings[2].predikat}</p>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Skor Akhir KPI</span>
                <span className="font-extrabold text-slate-800 font-mono text-base">
                  {rankings[2].nilaiKPI.toFixed(1)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Ranking Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 text-center w-16">Peringkat</th>
                <th className="py-3 px-4">Nama Guru Pendidik</th>
                <th className="py-3 px-4">Tahun & Semester</th>
                <th className="py-3 px-4 text-center">Kelengkapan Evidence</th>
                <th className="py-3 px-4 text-center">Skor Akhir KPI</th>
                <th className="py-3 px-4">Predikat Capaian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rankings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    <Award className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="font-medium text-slate-600">Belum ada penilaian KPI pada periode ini</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Admin madrasah dapat melakukan penilaian dengan menekan tombol &ldquo;Input Penilaian KPI Guru&rdquo;.
                    </p>
                  </td>
                </tr>
              ) : (
                rankings.map((item) => (
                  <tr
                    key={item.guru}
                    className={`hover:bg-slate-50/80 transition ${
                      item.peringkat === 1 ? 'bg-amber-50/30' : ''
                    }`}
                  >
                    <td className="py-3 px-4 text-center font-bold">
                      {item.peringkat === 1 ? (
                        <span className="w-7 h-7 mx-auto rounded-full bg-amber-500 text-white font-mono flex items-center justify-center shadow-xs">
                          1
                        </span>
                      ) : item.peringkat === 2 ? (
                        <span className="w-7 h-7 mx-auto rounded-full bg-slate-300 text-slate-800 font-mono flex items-center justify-center">
                          2
                        </span>
                      ) : item.peringkat === 3 ? (
                        <span className="w-7 h-7 mx-auto rounded-full bg-amber-700 text-white font-mono flex items-center justify-center">
                          3
                        </span>
                      ) : (
                        <span className="text-slate-500 font-mono">{item.peringkat}</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{item.guru}</div>
                      <div className="text-[11px] text-slate-400">Pendidik MA Raudlatut Tholibin</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {item.tahunAjaran} · {item.periode}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="font-mono font-semibold text-slate-800">
                          {item.kelengkapanEvidence}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-extrabold text-sm text-emerald-800">
                      {item.nilaiKPI.toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.predikat === 'Istimewa'
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : item.predikat === 'Sangat Baik'
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : item.predikat === 'Baik'
                            ? 'bg-blue-100 text-blue-900 border border-blue-300'
                            : item.predikat === 'Cukup'
                            ? 'bg-slate-100 text-slate-800 border border-slate-300'
                            : 'bg-rose-100 text-rose-900 border border-rose-300'
                        }`}
                      >
                        {item.predikat}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  Award,
  Trophy,
  FileCheck2,
  Printer,
  Sparkles,
  HeartHandshake,
  CheckCircle2,
} from 'lucide-react';
import { AuthSession, GuruUser, PenilaianKPI } from '../../types';
import { KPI_AREAS, MADRASAH_INFO, SEMESTER_OPTIONS, TAHUN_AJARAN_OPTIONS } from '../../utils/constants';
import {
  getPenilaianKPIList,
  getRankingGuru,
  getRewards,
  getCoachings,
  getEvidenceList,
} from '../../utils/storage';

interface TeacherPerformanceViewProps {
  session: AuthSession;
  activeTahunAjaran: string;
  activeSemester: string;
}

export const TeacherPerformanceView: React.FC<TeacherPerformanceViewProps> = ({
  session,
  activeTahunAjaran,
  activeSemester,
}) => {
  const guru = session.user as GuruUser;
  const [tahunAjaran, setTahunAjaran] = useState(activeTahunAjaran);
  const [periode, setPeriode] = useState(activeSemester);

  // Fetch individual assessments
  const assessments: PenilaianKPI[] = getPenilaianKPIList(periode, tahunAjaran).filter(
    (p) => p.guru.trim().toLowerCase() === guru.namaGuru.trim().toLowerCase()
  );
  const currentAssessment = assessments[0];

  // Fetch ranking position
  const allRankings = getRankingGuru(periode, tahunAjaran);
  const myRankItem = allRankings.find(
    (r) => r.guru.trim().toLowerCase() === guru.namaGuru.trim().toLowerCase()
  );

  // Evidence count
  const myEvidence = getEvidenceList({
    guru: guru.namaGuru,
    periode,
    tahunAjaran,
  });
  const verifiedCount = myEvidence.filter((e) => e.statusVerifikasi === 'TERVERIFIKASI').length;

  // Rewards & coaching for this teacher
  const myRewards = getRewards().filter(
    (r) => r.guru.trim().toLowerCase() === guru.namaGuru.trim().toLowerCase()
  );
  const myCoachings = getCoachings().filter(
    (c) => c.guru.trim().toLowerCase() === guru.namaGuru.trim().toLowerCase()
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 no-print">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-700" />
            Rapor Capaian Kinerja (KPI) Saya
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitoring prestasi, hasil supervisi perangkat ajar, dan status evaluasi semester
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Period selector */}
          <select
            value={tahunAjaran}
            onChange={(e) => setTahunAjaran(e.target.value)}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-emerald-500 shadow-2xs"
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
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-emerald-500 shadow-2xs"
          >
            {SEMESTER_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handlePrint}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak Rapor Kinerja
          </button>
        </div>
      </div>

      {/* Print Kop */}
      <div className="hidden print-only text-center border-b pb-4 mb-6">
        <h1 className="text-base font-bold">{MADRASAH_INFO.name}</h1>
        <p className="text-xs">{MADRASAH_INFO.subName} · {MADRASAH_INFO.address}</p>
        <h2 className="text-sm font-bold uppercase mt-2">
          LEMBAR HASIL EVALUASI KINERJA (KPI) PENDIDIK
        </h2>
        <p className="text-xs text-slate-600">
          Nama: <strong>{guru.namaGuru}</strong> · NIP: {guru.nip} · Mapel: {guru.mataPelajaran}
        </p>
        <p className="text-xs text-slate-600">
          Tahun Ajaran: {tahunAjaran} · Periode: {periode}
        </p>
      </div>

      {/* Main KPI Scoreboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Score & Predicate */}
        <div className="bg-linear-to-br from-emerald-950 via-slate-900 to-slate-950 text-white rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">
              Nilai Akhir KPI
            </span>
            <Sparkles className="w-4 h-4 text-yellow-400" />
          </div>

          <div className="my-3">
            <div className="text-4xl font-extrabold text-yellow-400 font-mono tracking-tight">
              {currentAssessment ? currentAssessment.nilaiKPI.toFixed(1) : '-'}
              <span className="text-xs text-slate-400 ml-1 font-normal font-sans">/ 100</span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Predikat:{' '}
              <strong className="text-white">
                {currentAssessment ? currentAssessment.predikat : 'Belum Dinilai'}
              </strong>
            </p>
          </div>

          <div className="pt-3 border-t border-emerald-900/40 text-[11px] text-emerald-300/80">
            {currentAssessment
              ? 'Penilaian resmi telah diverifikasi oleh tim penilai madrasah.'
              : 'Menunggu proses supervisi dan penilaian semester dari pimpinan.'}
          </div>
        </div>

        {/* Individual Rank */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
              Peringkat Individual
            </span>
            <Trophy className="w-5 h-5 text-amber-500" />
          </div>

          <div className="my-3">
            <div className="text-3xl font-extrabold text-slate-900 font-mono">
              {myRankItem ? `#${myRankItem.peringkat}` : '-'}
              <span className="text-xs text-slate-400 font-sans font-normal ml-2">
                dari {allRankings.length} pendidik
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Peringkat bersifat individual & rahasia
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500">
            {myRankItem && myRankItem.peringkat <= 3
              ? '🎉 Selamat! Kinerja Anda berada di kelompok unggulan madrasah.'
              : 'Pertahankan kedisiplinan dan kelengkapan perangkat ajar Anda.'}
          </div>
        </div>

        {/* Evidence Completeness */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
              Kelengkapan Evidence
            </span>
            <FileCheck2 className="w-5 h-5 text-emerald-600" />
          </div>

          <div className="my-3">
            <div className="text-3xl font-extrabold text-emerald-800 font-mono">
              {currentAssessment ? `${currentAssessment.kelengkapanEvidence}%` : `${verifiedCount * 9}%`}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {verifiedCount} bukti fisik telah terverifikasi
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500">
            Pastikan 11 instrumen dilengkapi sebelum akhir semester.
          </div>
        </div>
      </div>

      {/* 7 Area Breakdown Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
            Rincian Nilai 7 Area Kinerja KPI Tertimbang
          </h3>
          <span className="text-xs text-slate-500">Standar Penilaian Madrasah</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/50 text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">No</th>
                <th className="py-3 px-4">Area Kinerja Pendidik</th>
                <th className="py-3 px-4 text-center">Bobot</th>
                <th className="py-3 px-4 text-center">Skor (1 - 5)</th>
                <th className="py-3 px-4 text-center">Nilai Tertimbang</th>
                <th className="py-3 px-4">Catatan Umpan Balik Verifikator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {KPI_AREAS.map((area, idx) => {
                const score = currentAssessment?.scores?.[area.name] || 0;
                const weighted = score ? ((score / 5) * area.weight).toFixed(1) : '-';
                const note = currentAssessment?.notes?.[area.name] || '-';

                return (
                  <tr key={area.name} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono text-slate-400">{idx + 1}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{area.name}</div>
                      <div className="text-[11px] text-slate-400">{area.description}</div>
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-medium text-slate-600">
                      {area.weight}%
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-block px-2 py-0.5 rounded-md font-mono font-bold bg-slate-100 text-slate-800">
                        {score || '-'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold text-emerald-800">
                      {weighted}
                    </td>
                    <td className="py-3 px-4 text-slate-600 italic max-w-xs">
                      {note}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {currentAssessment && (
              <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
                <tr>
                  <td colSpan={2} className="py-3 px-4 text-slate-900">
                    Total Capaian Skor KPI
                  </td>
                  <td className="py-3 px-4 text-center font-mono">100%</td>
                  <td className="py-3 px-4 text-center font-mono">-</td>
                  <td className="py-3 px-4 text-center font-mono text-emerald-800 text-sm">
                    {currentAssessment.nilaiKPI.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-emerald-900 font-semibold">
                    Predikat: {currentAssessment.predikat}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Rewards and Coaching Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Rewards Received */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100">
            <Trophy className="w-4 h-4 text-amber-500" />
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
              Apresiasi & Reward Diterima
            </h4>
          </div>

          {myRewards.length === 0 ? (
            <p className="text-xs text-slate-400 py-3 text-center">
              Belum ada riwayat penghargaan pada periode ini.
            </p>
          ) : (
            <div className="space-y-2.5">
              {myRewards.map((rew) => (
                <div
                  key={rew.id}
                  className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-amber-900">{rew.kategoriReward}</strong>
                    <span className="text-[10px] bg-amber-200/80 text-amber-900 font-semibold px-2 py-0.5 rounded-full">
                      {rew.status}
                    </span>
                  </div>
                  <p className="text-slate-700">{rew.bentukReward}</p>
                  <p className="text-[11px] text-slate-500 italic">&ldquo;{rew.keterangan}&rdquo;</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Coaching & Rencana Tindak Lanjut */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100">
            <HeartHandshake className="w-4 h-4 text-emerald-700" />
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
              Program Coaching & Pembinaan
            </h4>
          </div>

          {myCoachings.length === 0 ? (
            <p className="text-xs text-slate-400 py-3 text-center">
              Tidak ada catatan pembinaan khusus yang dijadwalkan.
            </p>
          ) : (
            <div className="space-y-2.5">
              {myCoachings.map((c) => (
                <div
                  key={c.id}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-slate-900">Area: {c.areaPembinaan}</strong>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full">
                      {c.status}
                    </span>
                  </div>
                  <p className="text-slate-600">{c.catatan}</p>
                  <div className="pt-1 text-[11px] text-slate-500 flex items-center justify-between">
                    <span>Target: {c.targetTanggal || 'Akhir Semester'}</span>
                    <span className="text-emerald-700 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {c.rencanaTindakLanjut}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

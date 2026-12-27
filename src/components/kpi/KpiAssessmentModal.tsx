import React, { useState } from 'react';
import { X, Award, Check, Calculator, Sparkles } from 'lucide-react';
import { GuruUser, PenilaianKPI } from '../../types';
import {
  KPI_AREAS,
  KPI_INSTRUMENTS,
  SEMESTER_OPTIONS,
  TAHUN_AJARAN_OPTIONS,
} from '../../utils/constants';
import {
  getEvidenceList,
  savePenilaianKPI,
  calculatePredicate,
  getPenilaianKPIList,
} from '../../utils/storage';
import { generateId } from '../../utils/crypto';

interface KpiAssessmentModalProps {
  gurus: GuruUser[];
  activeTahunAjaran: string;
  activeSemester: string;
  verifier: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const KpiAssessmentModal: React.FC<KpiAssessmentModalProps> = ({
  gurus,
  activeTahunAjaran,
  activeSemester,
  verifier,
  onClose,
  onSuccess,
}) => {
  const activeGurus = gurus.filter((g) => g.status === 'Aktif');

  const [selectedGuru, setSelectedGuru] = useState<string>(
    activeGurus[0]?.namaGuru || ''
  );
  const [tahunAjaran, setTahunAjaran] = useState(activeTahunAjaran);
  const [periode, setPeriode] = useState(activeSemester);

  // Existing assessment check
  const existingList = getPenilaianKPIList(periode, tahunAjaran);
  const existing = existingList.find((p) => p.guru === selectedGuru);

  // Scores (1 - 5) for each area
  const [scores, setScores] = useState<Record<string, number>>(() => {
    if (existing?.scores) return { ...existing.scores };
    const init: Record<string, number> = {};
    KPI_AREAS.forEach((a) => {
      init[a.name] = 4; // default score 4 (Sangat Baik)
    });
    return init;
  });

  const [notes, setNotes] = useState<Record<string, string>>(() => {
    return existing?.notes ? { ...existing.notes } : {};
  });

  const [loading, setLoading] = useState(false);

  // Evidence completeness calculation
  const allEvidence = getEvidenceList({
    guru: selectedGuru,
    periode,
    tahunAjaran,
  });
  const verifiedInstruments = new Set(
    allEvidence
      .filter((e) => e.statusVerifikasi === 'TERVERIFIKASI')
      .map((e) => e.instrumen)
  );
  const completenessPercent = Math.min(
    100,
    Math.round((verifiedInstruments.size / KPI_INSTRUMENTS.length) * 100)
  );

  // Total calculation
  let totalScore = 0;
  KPI_AREAS.forEach((a) => {
    const raw = scores[a.name] || 1;
    const weighted = (raw / 5) * a.weight;
    totalScore += weighted;
  });
  const roundedScore = Math.round(totalScore * 100) / 100;
  const predicate = calculatePredicate(roundedScore);

  const handleScoreChange = (areaName: string, val: number) => {
    setScores((prev) => ({ ...prev, [areaName]: val }));
  };

  const handleNoteChange = (areaName: string, val: string) => {
    setNotes((prev) => ({ ...prev, [areaName]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGuru) {
      alert('Pilih guru yang akan dinilai.');
      return;
    }

    setLoading(true);
    try {
      const assessment: PenilaianKPI = {
        id: existing?.id || generateId('kpi'),
        timestamp: new Date().toISOString(),
        periode,
        tahunAjaran,
        guru: selectedGuru,
        scores,
        notes,
        nilaiKPI: roundedScore,
        predikat: predicate,
        kelengkapanEvidence: completenessPercent,
        status: 'TERVERIFIKASI',
      };

      savePenilaianKPI(assessment, verifier);
      onSuccess();
    } catch {
      alert('Gagal menyimpan penilaian KPI.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-emerald-950 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-800 text-yellow-400 rounded-xl">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-tight">
                Master Scoring Sheet KPI Guru Madrasah
              </h3>
              <p className="text-xs text-emerald-300">
                Penilaian Kinerja 7 Area Tertimbang MA Raudlatut Tholibin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-emerald-400 hover:text-white rounded-lg hover:bg-emerald-900 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Target Guru & Period Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Pendidik / Guru Dinilai
              </label>
              <select
                value={selectedGuru}
                onChange={(e) => setSelectedGuru(e.target.value)}
                className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500"
              >
                {activeGurus.map((g) => (
                  <option key={g.id} value={g.namaGuru}>
                    {g.namaGuru} ({g.mataPelajaran})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Tahun Ajaran
              </label>
              <select
                value={tahunAjaran}
                onChange={(e) => setTahunAjaran(e.target.value)}
                className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
              >
                {TAHUN_AJARAN_OPTIONS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Periode Semester
              </label>
              <select
                value={periode}
                onChange={(e) => setPeriode(e.target.value)}
                className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
              >
                {SEMESTER_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Evidence Completeness Status Banner */}
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <span>
                Evidence Terverifikasi: <strong>{verifiedInstruments.size}</strong> dari 11 instrumen
              </span>
            </div>
            <span className="font-mono font-bold text-emerald-900 bg-emerald-100/80 px-2.5 py-0.5 rounded-full">
              Kelengkapan: {completenessPercent}%
            </span>
          </div>

          {/* 7 Scoring Areas Table */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center justify-between">
              <span>Rincian Skoring 7 Area Kinerja (Skala 1 - 5)</span>
              <span className="text-slate-400 font-normal">Bobot Total = 100%</span>
            </h4>

            <div className="space-y-3">
              {KPI_AREAS.map((area, idx) => {
                const currentVal = scores[area.name] || 4;
                const weighted = Math.round(((currentVal / 5) * area.weight) * 100) / 100;

                return (
                  <div
                    key={area.name}
                    className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs space-y-2 hover:border-emerald-300 transition"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-slate-400">
                            0{idx + 1}.
                          </span>
                          <h5 className="font-bold text-xs text-slate-900">{area.name}</h5>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-semibold">
                            Bobot: {area.weight}%
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 ml-6">
                          {area.description}
                        </p>
                      </div>

                      {/* Score Selector (1 to 5) */}
                      <div className="flex items-center gap-3 ml-6 sm:ml-0">
                        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                          {[1, 2, 3, 4, 5].map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => handleScoreChange(area.name, num)}
                              className={`w-7 h-7 rounded-lg text-xs font-bold transition ${
                                currentVal === num
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                              }`}
                            >
                              {num}
                            </button>
                          ))}
                        </div>

                        <div className="w-14 text-right font-mono font-bold text-emerald-800 text-xs">
                          {weighted.toFixed(1)} pts
                        </div>
                      </div>
                    </div>

                    {/* Quick feedback note */}
                    <div className="ml-6">
                      <input
                        type="text"
                        value={notes[area.name] || ''}
                        onChange={(e) => handleNoteChange(area.name, e.target.value)}
                        placeholder="Catatan pengamatan khusus (opsional)..."
                        className="w-full px-2.5 py-1 text-[11px] bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Real-time Calculation Summary Card */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-yellow-400/20 text-yellow-400 rounded-2xl flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] text-slate-400 uppercase tracking-wider block">
                  Predikat Capaian Kinerja
                </span>
                <h4 className="text-xl font-extrabold text-white">{predicate}</h4>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-400 block">Total Skor Akhir KPI:</span>
              <span className="text-3xl font-extrabold text-yellow-400 font-mono">
                {roundedScore.toFixed(2)}
              </span>
              <span className="text-xs text-slate-400 ml-1">/ 100</span>
            </div>
          </div>

          {/* Footer Submit */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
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
              className="px-5 py-2.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              {loading ? 'Menyimpan...' : 'Simpan Penilaian KPI'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

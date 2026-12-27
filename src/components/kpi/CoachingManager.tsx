import React, { useState } from 'react';
import { HeartHandshake, Plus, Trash2, X, Check, Calendar } from 'lucide-react';
import { AuthSession, CoachingItem, GuruUser } from '../../types';
import { KPI_AREAS, SEMESTER_OPTIONS, TAHUN_AJARAN_OPTIONS } from '../../utils/constants';
import { generateId } from '../../utils/crypto';
import { getCoachings, saveCoaching, deleteCoaching, getGurus } from '../../utils/storage';

interface CoachingManagerProps {
  session: AuthSession;
  activeTahunAjaran: string;
  activeSemester: string;
}

export const CoachingManager: React.FC<CoachingManagerProps> = ({
  session,
  activeTahunAjaran,
  activeSemester,
}) => {
  const [coachings, setCoachings] = useState<CoachingItem[]>(getCoachings());
  const [gurus] = useState<GuruUser[]>(getGurus());
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [guru, setGuru] = useState(gurus[0]?.namaGuru || '');
  const [tahunAjaran, setTahunAjaran] = useState(activeTahunAjaran);
  const [periode, setPeriode] = useState(activeSemester);
  const [areaPembinaan, setAreaPembinaan] = useState(KPI_AREAS[0].name);
  const [catatan, setCatatan] = useState('');
  const [rencanaTindakLanjut, setRencanaTindakLanjut] = useState('');
  const [targetTanggal, setTargetTanggal] = useState('');
  const [status, setStatus] = useState<'Rencana' | 'Berjalan' | 'Selesai'>('Berjalan');

  const refreshData = () => {
    setCoachings(getCoachings());
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catatan.trim() || !rencanaTindakLanjut.trim()) {
      alert('Harap lengkapi catatan dan rencana tindak lanjut.');
      return;
    }

    const item: CoachingItem = {
      id: generateId('coach'),
      timestamp: new Date().toISOString(),
      periode,
      tahunAjaran,
      guru,
      areaPembinaan,
      catatan: catatan.trim(),
      rencanaTindakLanjut: rencanaTindakLanjut.trim(),
      targetTanggal: targetTanggal || 'Akhir Semester',
      status,
    };

    saveCoaching(
      item,
      session.role === 'admin' ? 'admin' : (session.user as GuruUser).namaGuru
    );
    setIsModalOpen(false);
    setCatatan('');
    setRencanaTindakLanjut('');
    refreshData();
  };

  const handleDelete = (id: string, guruName: string) => {
    if (confirm(`Hapus catatan coaching untuk ${guruName}?`)) {
      deleteCoaching(
        id,
        session.role === 'admin' ? 'admin' : (session.user as GuruUser).namaGuru
      );
      refreshData();
    }
  };

  return (
    <div className="space-y-6">
      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900 text-sm">Form Coaching & Tindak Lanjut</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Guru yang Dibina</label>
                <select
                  value={guru}
                  onChange={(e) => setGuru(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {gurus
                    .filter((g) => g.status === 'Aktif')
                    .map((g) => (
                      <option key={g.id} value={g.namaGuru}>
                        {g.namaGuru} ({g.mataPelajaran})
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tahun Ajaran</label>
                  <select
                    value={tahunAjaran}
                    onChange={(e) => setTahunAjaran(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {TAHUN_AJARAN_OPTIONS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Periode</label>
                  <select
                    value={periode}
                    onChange={(e) => setPeriode(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {SEMESTER_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Area Pembinaan KPI</label>
                <select
                  value={areaPembinaan}
                  onChange={(e) => setAreaPembinaan(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {KPI_AREAS.map((a) => (
                    <option key={a.name} value={a.name}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Catatan Supervisi / Analisis Masalah
                </label>
                <textarea
                  rows={2}
                  required
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Catatan kelemahan atau hal yang perlu ditingkatkan..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Rencana Aksi Tindak Lanjut
                </label>
                <textarea
                  rows={2}
                  required
                  value={rencanaTindakLanjut}
                  onChange={(e) => setRencanaTindakLanjut(e.target.value)}
                  placeholder="Pelatihan, pendampingan peer-teaching, penyusunan ulang modul..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Tanggal</label>
                  <input
                    type="date"
                    value={targetTanggal}
                    onChange={(e) => setTargetTanggal(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status Pembinaan</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="Berjalan">Berjalan</option>
                    <option value="Rencana">Rencana</option>
                    <option value="Selesai">Tuntas / Selesai</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold flex items-center gap-1 shadow-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  Simpan Form Coaching
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-emerald-700" />
            Pembinaan & Coaching Form Guru
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pendampingan profesional, supervisi berkala, dan rencana tindak lanjut kinerja madrasah
          </p>
        </div>

        {session.role === 'admin' && (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Jadwalkan Coaching Baru
          </button>
        )}
      </div>

      {/* Coaching List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {coachings.length === 0 ? (
          <div className="col-span-full py-12 text-center bg-white border border-slate-200 rounded-2xl">
            <HeartHandshake className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-slate-600 text-sm">Belum ada agenda coaching</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Admin madrasah dapat membuat catatan pembinaan dan rencana tindak lanjut bagi pendidik.
            </p>
          </div>
        ) : (
          coachings.map((c) => (
            <div
              key={c.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{c.guru}</h4>
                    <span className="text-xs text-emerald-800 font-semibold">
                      Area: {c.areaPembinaan}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                      c.status === 'Selesai'
                        ? 'bg-emerald-100 text-emerald-800'
                        : c.status === 'Berjalan'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs space-y-2">
                  <div>
                    <span className="font-semibold text-slate-700 block mb-0.5">
                      Catatan Temuan / Supervisi:
                    </span>
                    <p className="text-slate-600 italic">&ldquo;{c.catatan}&rdquo;</p>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60">
                    <span className="font-semibold text-emerald-900 block mb-0.5">
                      Rencana Aksi Tindak Lanjut:
                    </span>
                    <p className="text-slate-700">{c.rencanaTindakLanjut}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                  <div className="flex items-center gap-1 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Target: {c.targetTanggal || 'Akhir Semester'}
                  </div>
                  <span className="text-[11px] font-mono">
                    {c.tahunAjaran} · {c.periode}
                  </span>
                </div>
              </div>

              {session.role === 'admin' && (
                <div className="pt-3 mt-3 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id, c.guru)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    title="Hapus coaching"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

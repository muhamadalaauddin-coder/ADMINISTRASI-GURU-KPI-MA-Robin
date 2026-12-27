import React, { useState } from 'react';
import { Trophy, Plus, Trash2, X, Check, Award } from 'lucide-react';
import { AuthSession, GuruUser, RewardItem } from '../../types';
import { SEMESTER_OPTIONS, TAHUN_AJARAN_OPTIONS } from '../../utils/constants';
import { generateId } from '../../utils/crypto';
import { getRewards, saveReward, deleteReward, getGurus } from '../../utils/storage';

interface RewardManagerProps {
  session: AuthSession;
  activeTahunAjaran: string;
  activeSemester: string;
}

export const RewardManager: React.FC<RewardManagerProps> = ({
  session,
  activeTahunAjaran,
  activeSemester,
}) => {
  const [rewards, setRewards] = useState<RewardItem[]>(getRewards());
  const [gurus] = useState<GuruUser[]>(getGurus());
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [guru, setGuru] = useState(gurus[0]?.namaGuru || '');
  const [tahunAjaran, setTahunAjaran] = useState(activeTahunAjaran);
  const [periode, setPeriode] = useState(activeSemester);
  const [kategoriReward, setKategoriReward] = useState('Guru Berprestasi / Teladan');
  const [bentukReward, setBentukReward] = useState('Piagam Penghargaan & Insentif Kinerja');
  const [keterangan, setKeterangan] = useState('');
  const [status, setStatus] = useState<'Diusulkan' | 'Ditetapkan' | 'Diterima'>('Ditetapkan');

  const refreshData = () => {
    setRewards(getRewards());
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keterangan.trim()) {
      alert('Isi keterangan reward.');
      return;
    }

    const item: RewardItem = {
      id: generateId('rew'),
      timestamp: new Date().toISOString(),
      periode,
      tahunAjaran,
      guru,
      kategoriReward,
      bentukReward,
      keterangan: keterangan.trim(),
      status,
    };

    saveReward(
      item,
      session.role === 'admin' ? 'admin' : (session.user as GuruUser).namaGuru
    );
    setIsModalOpen(false);
    setKeterangan('');
    refreshData();
  };

  const handleDelete = (id: string, guruName: string) => {
    if (confirm(`Hapus catatan reward untuk ${guruName}?`)) {
      deleteReward(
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
              <h3 className="font-bold text-slate-900 text-sm">Tetapkan Reward Guru</h3>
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
                <label className="block font-semibold text-slate-700 mb-1">Penerima Reward</label>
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
                <label className="block font-semibold text-slate-700 mb-1">Kategori Reward</label>
                <input
                  type="text"
                  required
                  value={kategoriReward}
                  onChange={(e) => setKategoriReward(e.target.value)}
                  placeholder="Contoh: Guru Teladan Kedisiplinan"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Bentuk Apresiasi / Reward</label>
                <input
                  type="text"
                  required
                  value={bentukReward}
                  onChange={(e) => setBentukReward(e.target.value)}
                  placeholder="Contoh: Piagam Penghargaan Kepala Madrasah"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Keterangan Prestasi</label>
                <textarea
                  rows={2}
                  required
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  placeholder="Alasan penetapan penghargaan..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Status Penetapan</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Ditetapkan">Ditetapkan</option>
                  <option value="Diusulkan">Diusulkan</option>
                  <option value="Diterima">Telah Diterima Guru</option>
                </select>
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
                  Simpan Reward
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
            <Trophy className="w-5 h-5 text-amber-500" />
            Reward & Apresiasi Prestasi Guru
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Penghargaan atas capaian KPI unggul dan keteladanan pendidik MA Raudlatut Tholibin
          </p>
        </div>

        {session.role === 'admin' && (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Tetapkan Reward Baru
          </button>
        )}
      </div>

      {/* Rewards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rewards.length === 0 ? (
          <div className="col-span-full py-12 text-center bg-white border border-slate-200 rounded-2xl">
            <Award className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-slate-600 text-sm">Belum ada penetapan reward</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Admin madrasah dapat memberikan apresiasi reward kepada guru berprestasi.
            </p>
          </div>
        ) : (
          rewards.map((r) => (
            <div
              key={r.id}
              className="bg-white border border-amber-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 bg-amber-100 text-amber-900 text-[10px] font-bold rounded-full">
                    {r.status}
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{r.guru}</h4>
                  <p className="text-xs text-amber-800 font-semibold mt-0.5">
                    {r.kategoriReward}
                  </p>
                </div>

                <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-slate-400">Bentuk: </span>
                    <span className="font-medium text-slate-800">{r.bentukReward}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Keterangan: </span>
                    <span className="italic">{r.keterangan}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Periode: </span>
                    <span className="font-mono text-slate-700">
                      {r.tahunAjaran} · {r.periode}
                    </span>
                  </div>
                </div>
              </div>

              {session.role === 'admin' && (
                <div className="pt-3 mt-3 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id, r.guru)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    title="Hapus reward"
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

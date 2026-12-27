import React, { useState } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  KeyRound,
  Search,
  Clock,
  ShieldCheck,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { GuruUser } from '../../types';
import {
  getGurus,
  approveGuru,
  rejectGuru,
  resetGuruPassword,
} from '../../utils/storage';
import { hashPassword } from '../../utils/crypto';

interface GuruManagementProps {
  onRefresh: () => void;
}

export const GuruManagement: React.FC<GuruManagementProps> = ({ onRefresh }) => {
  const [gurus, setGurus] = useState<GuruUser[]>(getGurus());
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'pending'>('pending');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const refreshList = () => {
    setGurus(getGurus());
    onRefresh();
  };

  const handleApprove = (id: string, name: string) => {
    approveGuru(id);
    setActionNotice(`Akun guru ${name} telah berhasil disetujui dan aktif.`);
    refreshList();
    setTimeout(() => setActionNotice(null), 4000);
  };

  const handleReject = (id: string, name: string) => {
    if (confirm(`Yakin ingin menolak / menonaktifkan akun guru ${name}?`)) {
      rejectGuru(id);
      setActionNotice(`Status akun ${name} telah diubah menjadi nonaktif.`);
      refreshList();
      setTimeout(() => setActionNotice(null), 4000);
    }
  };

  const handleResetPassword = async (id: string, name: string) => {
    if (
      confirm(
        `Reset password untuk ${name}?\nPassword akan direset ke "12345678", dan guru ini AKAN DIWAJIBKAN membuat password baru saat login berikutnya.`
      )
    ) {
      const defaultHash = await hashPassword('12345678');
      resetGuruPassword(id, defaultHash);
      setActionNotice(
        `Password ${name} telah direset ke 12345678. Guru diwajibkan membuat password baru saat login.`
      );
      refreshList();
      setTimeout(() => setActionNotice(null), 5000);
    }
  };

  const pendingGurus = gurus.filter((g) => g.status === 'Pending');
  const filteredGurus = gurus.filter((g) => {
    const matchesSearch =
      g.namaGuru.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.mataPelajaran.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.username.toLowerCase().includes(searchTerm.toLowerCase());
    if (activeTab === 'pending') {
      return matchesSearch && g.status === 'Pending';
    }
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-700" />
            Pengelolaan Data & Persetujuan Akun Guru
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola status keaktifan, reset kata sandi, dan persetujuan registrasi pendidik madrasah
          </p>
        </div>

        {/* Tab switchers with notification badge */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 ${
              activeTab === 'pending'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Menunggu Persetujuan
            {pendingGurus.length > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-amber-500 text-white rounded-full text-[10px] font-bold">
                {pendingGurus.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
              activeTab === 'all'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua Guru ({gurus.length})
          </button>
        </div>
      </div>

      {/* Action Notification */}
      {actionNotice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-xs">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Search Input */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Cari nama guru, NIP, mapel, username..."
          className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Pending Approval Section */}
      {activeTab === 'pending' && (
        <div className="space-y-3">
          {pendingGurus.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">Tidak Ada Pendaftaran Tertunda</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Semua permohonan registrasi guru baru telah disetujui atau belum ada pendaftaran baru.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingGurus.map((guru) => (
                <div
                  key={guru.id}
                  className="bg-white border border-amber-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{guru.namaGuru}</h4>
                        <p className="text-xs text-slate-500 font-mono">
                          Username: <strong className="text-emerald-700">{guru.username}</strong> · PIN: {guru.pinAkses}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-[10px] font-semibold">
                        Menunggu Persetujuan
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1 pt-1 border-t border-slate-100">
                      <div>
                        <span className="text-slate-400">Mata Pelajaran: </span>
                        <span className="font-medium text-slate-800">{guru.mataPelajaran}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">NIP / NUPTK: </span>
                        <span className="font-mono text-slate-800">{guru.nip || '-'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Waktu Daftar: </span>
                        <span>{new Date(guru.registeredAt).toLocaleString('id-ID')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-4 mt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleApprove(guru.id, guru.namaGuru)}
                      className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Setujui Akun Guru
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReject(guru.id, guru.namaGuru)}
                      className="py-2 px-3 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5"
                    >
                      <UserX className="w-3.5 h-3.5" />
                      Tolak
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* All Teachers Table */}
      {activeTab === 'all' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Nama Guru & NIP</th>
                  <th className="py-3 px-4">Mata Pelajaran</th>
                  <th className="py-3 px-4">Username & PIN</th>
                  <th className="py-3 px-4">Status Akun</th>
                  <th className="py-3 px-4">Keamanan Sandi</th>
                  <th className="py-3 px-4 text-right">Tindakan Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredGurus.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-slate-400">
                      Tidak ada data guru yang cocok dengan pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredGurus.map((guru) => (
                    <tr key={guru.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{guru.namaGuru}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          NIP: {guru.nip || '-'}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-700">
                        {guru.mataPelajaran}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-mono text-emerald-800 font-semibold">
                          @{guru.username}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          PIN: {guru.pinAkses}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            guru.status === 'Aktif'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : guru.status === 'Pending'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {guru.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {guru.mustChangePassword ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-medium bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                            <AlertTriangle className="w-3 h-3 text-amber-600" />
                            Wajib Ganti Sandi
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-500">Normal (Hashed)</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {guru.status === 'Pending' && (
                            <button
                              type="button"
                              onClick={() => handleApprove(guru.id, guru.namaGuru)}
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition shadow-xs"
                            >
                              Setujui
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleResetPassword(guru.id, guru.namaGuru)}
                            title="Reset password ke default 12345678 (mewajibkan guru ganti password)"
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-amber-50 hover:text-amber-800 text-slate-700 rounded-lg text-xs font-medium transition flex items-center gap-1"
                          >
                            <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                            Reset Password
                          </button>
                          {guru.status === 'Aktif' ? (
                            <button
                              type="button"
                              onClick={() => handleReject(guru.id, guru.namaGuru)}
                              className="px-2 py-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                              title="Nonaktifkan akun"
                            >
                              <UserX className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            guru.status === 'Nonaktif' && (
                              <button
                                type="button"
                                onClick={() => handleApprove(guru.id, guru.namaGuru)}
                                className="px-2 py-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                                title="Aktifkan kembali akun"
                              >
                                <UserCheck className="w-3.5 h-3.5" />
                              </button>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

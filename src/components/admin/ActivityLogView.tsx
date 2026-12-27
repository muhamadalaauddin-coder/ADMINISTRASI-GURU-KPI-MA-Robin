import React, { useState } from 'react';
import { History, Search, Filter } from 'lucide-react';
import { ActivityLog } from '../../types';
import { getActivityLogs } from '../../utils/storage';

export const ActivityLogView: React.FC = () => {
  const [logs] = useState<ActivityLog[]>(getActivityLogs());
  const [searchTerm, setSearchTerm] = useState('');
  const [filterModule, setFilterModule] = useState('all');

  const filteredLogs = logs.filter((log) => {
    const matchesModule = filterModule === 'all' || log.modul === filterModule;
    const searchStr = `${log.pengguna} ${log.aktivitas} ${log.modul} ${log.keterangan}`.toLowerCase();
    const matchesSearch = searchStr.includes(searchTerm.toLowerCase());
    return matchesModule && matchesSearch;
  });

  const uniqueModules = Array.from(new Set(logs.map((l) => l.modul)));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-700" />
            Log Aktivitas & Audit Sistem
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Rekam jejak setiap aksi pengguna, perubahan berkas, login, dan verifikasi penilaian madrasah
          </p>
        </div>

        <div className="text-xs text-slate-500 font-mono">
          Total Log Tercatat: <strong>{logs.length} entri</strong>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-semibold text-slate-600">Filter Modul:</span>
          <select
            value={filterModule}
            onChange={(e) => setFilterModule(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">Semua Modul</option>
            {uniqueModules.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari aktivitas atau pengguna..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 w-40">Waktu</th>
                <th className="py-3 px-4 w-48">Pengguna</th>
                <th className="py-3 px-4 w-40">Aktivitas</th>
                <th className="py-3 px-4 w-32">Modul</th>
                <th className="py-3 px-4">Keterangan / Rincian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-sans">
                    Tidak ada aktivitas yang sesuai.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition font-sans">
                    <td className="py-2.5 px-4 text-slate-400 font-mono text-[11px]">
                      {new Date(log.timestamp).toLocaleString('id-ID')}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">
                      {log.pengguna}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-emerald-800">
                      {log.aktivitas}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md font-mono text-[10px]">
                        {log.modul}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {log.keterangan}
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

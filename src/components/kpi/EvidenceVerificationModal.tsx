import React, { useState } from 'react';
import { X, CheckCircle2, AlertCircle, Clock, Check } from 'lucide-react';
import { EvidenceKPI, VerificationStatus } from '../../types';
import { verifyEvidenceItem } from '../../utils/storage';

interface EvidenceVerificationModalProps {
  evidence: EvidenceKPI;
  verifier: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const EvidenceVerificationModal: React.FC<EvidenceVerificationModalProps> = ({
  evidence,
  verifier,
  onClose,
  onSuccess,
}) => {
  const [status, setStatus] = useState<VerificationStatus>(evidence.statusVerifikasi);
  const [catatan, setCatatan] = useState(evidence.catatanVerifikator || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      verifyEvidenceItem(evidence.id, status, catatan.trim(), verifier);
      onSuccess();
    } catch {
      alert('Gagal memperbarui verifikasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Verifikasi Bukti Fisik KPI</h3>
            <p className="text-xs text-slate-500">Penelaahan instrumen oleh verifikator madrasah</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
            <div>
              <span className="text-slate-400">Guru: </span>
              <strong className="text-slate-900">{evidence.guru}</strong>
            </div>
            <div>
              <span className="text-slate-400">Instrumen: </span>
              <span className="font-medium text-slate-800">{evidence.instrumen}</span>
            </div>
            <div>
              <span className="text-slate-400">Area: </span>
              <span className="text-slate-700">{evidence.areaKPI}</span>
            </div>
            <div>
              <span className="text-slate-400">Deskripsi: </span>
              <span className="text-slate-600 italic">&ldquo;{evidence.deskripsi}&rdquo;</span>
            </div>
          </div>

          {/* Status Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Status Hasil Verifikasi
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setStatus('TERVERIFIKASI')}
                className={`py-2 px-2 rounded-xl text-xs font-semibold border flex flex-col items-center justify-center gap-1 transition ${
                  status === 'TERVERIFIKASI'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Terverifikasi
              </button>

              <button
                type="button"
                onClick={() => setStatus('PERLU REVISI')}
                className={`py-2 px-2 rounded-xl text-xs font-semibold border flex flex-col items-center justify-center gap-1 transition ${
                  status === 'PERLU REVISI'
                    ? 'bg-amber-50 border-amber-500 text-amber-800 ring-2 ring-amber-500/20'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <AlertCircle className="w-4 h-4 text-amber-600" />
                Perlu Revisi
              </button>

              <button
                type="button"
                onClick={() => setStatus('BELUM DIVERIFIKASI')}
                className={`py-2 px-2 rounded-xl text-xs font-semibold border flex flex-col items-center justify-center gap-1 transition ${
                  status === 'BELUM DIVERIFIKASI'
                    ? 'bg-slate-100 border-slate-400 text-slate-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Clock className="w-4 h-4 text-slate-500" />
                Belum
              </button>
            </div>
          </div>

          {/* Catatan Verifikator */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Catatan & Masukan Verifikator
            </label>
            <textarea
              rows={3}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Berikan saran kelengkapan atau apresiasi kualitas dokumen..."
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Buttons */}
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
              className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              {loading ? 'Menyimpan...' : 'Simpan Status Verifikasi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

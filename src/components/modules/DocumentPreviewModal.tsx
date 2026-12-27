import React from 'react';
import { X, Download, ExternalLink, FileText, File } from 'lucide-react';
import { FileAttachment } from '../../types';

interface DocumentPreviewModalProps {
  title: string;
  fileData?: FileAttachment;
  fileUrl?: string;
  onClose: () => void;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  title,
  fileData,
  fileUrl,
  onClose,
}) => {
  const handleDownload = () => {
    if (!fileData) return;
    const link = document.createElement('a');
    link.href = fileData.base64;
    link.download = fileData.name || 'dokumen';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isImage = fileData?.mimeType.startsWith('image/');
  const isPdf = fileData?.mimeType === 'application/pdf';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{title}</h3>
              <p className="text-xs text-slate-500">
                {fileData?.name || (fileUrl ? 'Tautan Berkas Eksternal' : 'Pratinjau Dokumen')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {fileData && (
              <button
                type="button"
                onClick={handleDownload}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                Unduh
              </button>
            )}
            {fileUrl && (
              <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Buka Link
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Viewer */}
        <div className="flex-1 overflow-auto p-6 flex items-center justify-center bg-slate-100 min-h-[350px]">
          {isImage && fileData ? (
            <img
              src={fileData.base64}
              alt={fileData.name}
              className="max-h-[70vh] object-contain rounded-xl shadow-xs border border-slate-300"
            />
          ) : isPdf && fileData ? (
            <iframe
              src={fileData.base64}
              title={fileData.name}
              className="w-full h-[65vh] rounded-xl border border-slate-300 bg-white"
            />
          ) : fileData ? (
            <div className="text-center p-8 bg-white rounded-2xl border border-slate-200 shadow-xs max-w-md">
              <File className="w-16 h-16 text-emerald-600 mx-auto mb-3" />
              <h4 className="font-bold text-slate-800 text-sm mb-1">{fileData.name}</h4>
              <p className="text-xs text-slate-500 mb-4">
                Tipe Berkas: {fileData.mimeType} ·{' '}
                {fileData.size ? `${Math.round(fileData.size / 1024)} KB` : ''}
              </p>
              <button
                type="button"
                onClick={handleDownload}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 shadow-xs transition"
              >
                <Download className="w-4 h-4" />
                Unduh Berkas Sekarang
              </button>
            </div>
          ) : fileUrl ? (
            <div className="text-center p-8 bg-white rounded-2xl border border-slate-200 shadow-xs max-w-md">
              <ExternalLink className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
              <h4 className="font-bold text-slate-800 text-sm mb-2">Tautan Dokumen Eksternal</h4>
              <p className="text-xs text-slate-600 break-all mb-4 font-mono bg-slate-50 p-2 rounded-lg border border-slate-200">
                {fileUrl}
              </p>
              <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 shadow-xs transition"
              >
                <ExternalLink className="w-4 h-4" />
                Buka di Google Drive / Tab Baru
              </a>
            </div>
          ) : (
            <div className="text-center text-slate-400 text-xs">Tidak ada berkas atau tautan yang tersedia.</div>
          )}
        </div>
      </div>
    </div>
  );
};

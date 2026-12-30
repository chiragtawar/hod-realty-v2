import React, { useState, useEffect, useRef } from 'react';
import { X, Printer, Download, Share2, FileCheck2, AlertCircle } from 'lucide-react';
import { API_BASE, httpClient } from '@/shared/api/httpClient';

interface ReceiptPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  receiptEndpoint: string | null; // e.g. /owner/collections/{id}/receipt or /tenant/history/{id}/receipt
  receiptNumber?: string;
  shareTitle?: string;
  shareText?: string;
}

export const ReceiptPreviewModal: React.FC<ReceiptPreviewModalProps> = ({
  isOpen,
  onClose,
  receiptEndpoint,
  receiptNumber = 'Receipt',
  shareTitle = 'Payment Receipt',
  shareText = 'Payment receipt from HOD Realty',
}) => {
  const [html, setHtml] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shareMsg, setShareMsg] = useState('');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!isOpen || !receiptEndpoint) return;
    let cancelled = false;

    const loadReceipt = async () => {
      setLoading(true);
      setError('');
      setShareMsg('');
      try {
        const token = httpClient.getToken();
        const res = await fetch(`${API_BASE}${receiptEndpoint}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error('Unable to load receipt');
        const text = await res.text();
        if (!cancelled) setHtml(text);
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'Failed to load receipt');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadReceipt();
    return () => {
      cancelled = true;
    };
  }, [isOpen, receiptEndpoint]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePrintOrPdf = () => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.focus();
      iframeRef.current.contentWindow.print();
    }
  };

  const handleDownloadHtml = () => {
    if (!html) return;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${receiptNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    setShareMsg('');
    if (navigator.share) {
      try {
        const file = new File([html], `${receiptNumber}.html`, { type: 'text/html' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: shareTitle, text: shareText, files: [file] });
        } else {
          await navigator.share({ title: shareTitle, text: `${shareText} (${receiptNumber})` });
        }
        return;
      } catch {
        // user cancelled or fallback
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareTitle} - #${receiptNumber}: ${shareText}`);
      setShareMsg('Receipt summary copied to clipboard.');
    } catch {
      handleDownloadHtml();
      setShareMsg('Receipt downloaded for sharing.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-3xl rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#e5ece8] flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#e5ece8] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-hod-soft flex items-center justify-center flex-shrink-0">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#1c2b25] truncate">
                Receipt Preview • #{receiptNumber}
              </h2>
              <p className="text-xs text-[#5c7167]">A4 print-ready property-branded receipt</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#5c7167] hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="px-4 sm:px-6 py-2.5 bg-[#f7faf8] border-b border-[#e5ece8] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrintOrPdf}
            disabled={!html}
            className="btn-primary text-xs py-2 px-3 min-h-[38px] gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
          <button
            type="button"
            onClick={handlePrintOrPdf}
            disabled={!html}
            className="btn-secondary text-xs py-2 px-3 min-h-[38px] gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Receipt</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            disabled={!html}
            className="btn-secondary text-xs py-2 px-3 min-h-[38px] gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share Receipt</span>
          </button>
          {shareMsg && <span className="text-xs text-emerald-700 font-semibold ml-auto">{shareMsg}</span>}
        </div>

        {/* Preview Area */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 bg-[#f1f5f2] min-h-[380px]">
          {loading ? (
            <div className="py-16 text-center text-sm text-[#5c7167]">Generating receipt preview...</div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          ) : (
            <iframe
              ref={iframeRef}
              title={`Receipt ${receiptNumber}`}
              srcDoc={html}
              className="w-full h-[540px] bg-white rounded-xl border border-[#e5ece8] shadow-sm"
            />
          )}
        </div>
      </div>
    </div>
  );
};

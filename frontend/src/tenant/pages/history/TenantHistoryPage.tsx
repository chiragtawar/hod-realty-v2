import React, { useState, useEffect } from 'react';
import { History, Download, Eye } from 'lucide-react';
import { tenantApi } from '@/tenant/api/tenantApi';
import { TenantPayment } from '@/tenant/types';
import { ReceiptPreviewModal } from '@/shared/components/ReceiptPreviewModal';

export const TenantHistoryPage: React.FC = () => {
  const [history, setHistory] = useState<TenantPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState<TenantPayment | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await tenantApi.getHistory();
        setHistory(data || []);
      } catch {
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1c2b25]">Payment History</h1>
        <p className="text-sm text-[#5c7167]">View your past payments, charge breakups, and official receipts</p>
      </div>

      <div className="hod-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#5c7167]">Loading payment history...</div>
        ) : history.length === 0 ? (
          <div className="p-10 text-center">
            <History className="w-10 h-10 text-[#5c7167]/50 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-[#1c2b25]">No payments recorded yet</h3>
            <p className="text-xs text-[#5c7167] mt-1">Your verified rent and utility receipts will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#e5ece8]">
            {history.map((p) => (
              <div key={p.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-hod-primary">
                      #{p.receiptNumber} • {p.paymentDate}
                    </p>
                    <p className="text-lg font-extrabold text-[#1c2b25]">
                      ₹{Number(p.amount).toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-[#5c7167]">
                      Method: {p.paymentMode || p.paymentMethod || 'UPI'}
                      {p.referenceNumber ? ` • Ref: ${p.referenceNumber}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="badge-paid">{p.status || 'RECORDED'}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedReceipt(p)}
                      className="btn-primary text-xs py-2 px-3 min-h-[40px] gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Receipt</span>
                    </button>
                  </div>
                </div>

                {((p.rentAmount ?? 0) > 0 || (p.maintenanceAmount ?? 0) > 0 || (p.electricityAmount ?? 0) > 0) && (
                  <div className="grid grid-cols-3 gap-2 bg-[#f7faf8] p-2.5 rounded-xl text-xs">
                    <div>
                      <p className="text-[10px] text-[#5c7167]">Rent</p>
                      <p className="font-semibold text-[#1c2b25]">₹{(p.rentAmount ?? 0).toLocaleString('en-IN')}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#5c7167]">Maintenance</p>
                      <p className="font-semibold text-[#1c2b25]">₹{(p.maintenanceAmount ?? 0).toLocaleString('en-IN')}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#5c7167]">Electricity</p>
                      <p className="font-semibold text-hod-primary">₹{(p.electricityAmount ?? 0).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <ReceiptPreviewModal
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        receiptEndpoint={selectedReceipt ? `/tenant/history/${selectedReceipt.id}/receipt` : null}
        receiptNumber={selectedReceipt?.receiptNumber}
      />
    </div>
  );
};

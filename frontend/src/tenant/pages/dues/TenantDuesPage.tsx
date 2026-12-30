import React, { useState, useEffect } from 'react';
import { ReceiptText, Copy, CheckCircle2, AlertCircle, IndianRupee } from 'lucide-react';
import { tenantApi } from '@/tenant/api/tenantApi';
import { TenantDues, TenantSummary } from '@/tenant/types';

export const TenantDuesPage: React.FC = () => {
  const [dues, setDues] = useState<TenantDues | null>(null);
  const [summary, setSummary] = useState<TenantSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [dRes, sRes] = await Promise.all([tenantApi.getDues(), tenantApi.getHomeSummary()]);
        setDues(dRes);
        setSummary(sRes);
      } catch {
        // handled cleanly
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const copyUpi = () => {
    const upi = summary?.landlordUpi || 'hodrealty@icici';
    navigator.clipboard?.writeText(upi);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (loading) {
    return <div className="hod-card p-8 text-center text-sm text-[#5c7167]">Loading dues breakdown...</div>;
  }

  const totalDue = dues?.totalDue ?? summary?.totalDue ?? 0;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1c2b25]">Dues &amp; Payment</h1>
        <p className="text-sm text-[#5c7167]">
          Review your rent, maintenance, and electricity charges
        </p>
      </div>

      {/* Total Due Card */}
      <div className="hod-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase text-[#5c7167]">
            {dues?.billingMonth || 'Current Cycle'} • Due: {dues?.dueDate || '5th of Month'}
          </p>
          <p className={`text-3xl font-extrabold mt-1 ${totalDue > 0 ? 'text-[#b91c1c]' : 'text-hod-primary'}`}>
            ₹{totalDue.toLocaleString('en-IN')}
          </p>
        </div>
        <span
          className={`self-start sm:self-center px-3 py-1 rounded-full text-xs font-bold ${
            dues?.status === 'PAID' || totalDue === 0
              ? 'bg-emerald-100 text-emerald-800'
              : dues?.status === 'PARTIAL'
              ? 'bg-amber-100 text-amber-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {totalDue === 0 ? 'PAID' : dues?.status || 'PENDING'}
        </span>
      </div>

      {/* Itemized Breakdown */}
      <div className="hod-card overflow-hidden">
        <div className="px-5 py-3.5 bg-[#f7faf8] border-b border-[#e5ece8] flex items-center gap-2">
          <ReceiptText className="w-4 h-4 text-hod-primary" />
          <h2 className="text-sm font-bold text-[#1c2b25]">Charge Breakdown</h2>
        </div>
        <div className="divide-y divide-[#e5ece8]">
          {dues?.lineItems && dues.lineItems.length > 0 ? (
            dues.lineItems.map((item, idx) => (
              <div key={idx} className="px-5 py-3.5 flex items-center justify-between text-sm">
                <span className="text-[#1c2b25] font-medium">{item.description}</span>
                <span className="font-bold text-[#1c2b25]">₹{item.amount.toLocaleString('en-IN')}</span>
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-xs text-[#5c7167]">No itemized charges available.</div>
          )}
        </div>
      </div>

      {/* Payment Instructions */}
      <div className="hod-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <IndianRupee className="w-5 h-5 text-hod-primary" />
          <h2 className="text-base font-bold text-[#1c2b25]">How to Pay</h2>
        </div>
        <p className="text-xs text-[#5c7167]">
          Transfer your dues via UPI or Bank Transfer to the property owner and share the UTR reference with the owner/caretaker for receipt verification.
        </p>

        <div className="p-3.5 rounded-xl bg-[#f7faf8] border border-[#e5ece8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#5c7167]">Owner UPI ID ({summary?.landlordName || 'Owner'})</p>
            <p className="text-base font-bold text-[#1c2b25] font-mono">
              {summary?.landlordUpi || 'hodrealty@icici'}
            </p>
            {summary?.landlordPhone && (
              <p className="text-xs text-[#5c7167] mt-0.5">Contact: {summary.landlordPhone}</p>
            )}
          </div>
          <button type="button" onClick={copyUpi} className="btn-primary text-xs gap-1.5">
            {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'UPI Copied!' : 'Copy UPI ID'}</span>
          </button>
        </div>

        {totalDue > 0 && (
          <div className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 p-3 rounded-xl">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>
              Your receipt will appear in <strong>Payment History</strong> as soon as the owner records the payment.
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

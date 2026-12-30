import React, { useState, useEffect } from 'react';
import { ShieldCheck } from 'lucide-react';
import { tenantApi } from '@/tenant/api/tenantApi';
import { TenantSummary } from '@/tenant/types';

export const TenantDepositPage: React.FC = () => {
  const [summary, setSummary] = useState<TenantSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    tenantApi
      .getHomeSummary()
      .then((res) => setSummary(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="hod-card p-8 text-center text-sm text-[#5c7167]">Loading deposit details...</div>;
  }

  const deposit = summary?.securityDeposit ?? 0;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1c2b25]">Security Deposit</h1>
        <p className="text-sm text-[#5c7167]">Refundable deposit held for your room tenancy</p>
      </div>

      <div className="hod-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-[#5c7167]">Total Security Deposit Held</p>
            <p className="text-3xl font-extrabold text-hod-primary mt-1">
              ₹{deposit.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-hod-soft flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#e5ece8] text-xs">
          <div className="p-3 rounded-xl bg-[#f7faf8]">
            <p className="text-[#5c7167]">Deductions</p>
            <p className="font-bold text-[#1c2b25] mt-0.5">₹0</p>
          </div>
          <div className="p-3 rounded-xl bg-[#f7faf8]">
            <p className="text-[#5c7167]">Refunded</p>
            <p className="font-bold text-[#1c2b25] mt-0.5">₹0</p>
          </div>
          <div className="p-3 rounded-xl bg-[#f7faf8]">
            <p className="text-[#5c7167]">Remaining Balance</p>
            <p className="font-bold text-hod-primary mt-0.5">₹{deposit.toLocaleString('en-IN')}</p>
          </div>
        </div>

        <p className="text-xs text-[#5c7167]">
          Property: <strong>{summary?.propertyName}</strong> • Room <strong>{summary?.roomNumber}</strong> • Move-in:{' '}
          <strong>{summary?.moveInDate || '-'}</strong>
        </p>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  Zap,
  History,
  Download,
  MessageSquareWarning,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { tenantApi } from '@/tenant/api/tenantApi';
import { TenantSummary, TenantPayment, TenantNotification } from '@/tenant/types';
import { ReceiptPreviewModal } from '@/shared/components/ReceiptPreviewModal';

export const TenantHomePage: React.FC = () => {
  const [summary, setSummary] = useState<TenantSummary | null>(null);
  const [latestPayment, setLatestPayment] = useState<TenantPayment | null>(null);
  const [notifications, setNotifications] = useState<TenantNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [sumRes, histRes, notifRes] = await Promise.all([
          tenantApi.getHomeSummary(),
          tenantApi.getHistory().catch(() => []),
          tenantApi.getNotifications().catch(() => []),
        ]);
        setSummary(sumRes);
        if (histRes && histRes.length > 0) setLatestPayment(histRes[0]);
        setNotifications((notifRes || []).slice(0, 2));
      } catch (err: any) {
        setError(err.message || 'Unable to load your dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return <div className="hod-card p-8 text-center text-sm text-[#5c7167]">Loading your home summary...</div>;
  }

  if (error && !summary) {
    return (
      <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-center gap-2">
        <AlertCircle className="w-4 h-4 flex-shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  const totalDue = summary?.totalDue ?? 0;

  return (
    <div className="space-y-5">
      {/* Welcome Banner */}
      <div className="hod-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#5c7167]">Welcome back,</p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1c2b25]">
            {summary?.tenantName || 'Resident'}
          </h1>
          <p className="text-xs sm:text-sm text-[#5c7167] mt-0.5">
            {summary?.propertyName} • {summary?.floor || 'Ground Floor'} •{' '}
            <strong className="text-[#1c2b25]">Room {summary?.roomNumber || '-'}</strong>
          </p>
        </div>
        <span
          className={`self-start sm:self-center px-3 py-1 rounded-full text-xs font-bold ${
            totalDue > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
          }`}
        >
          {totalDue > 0 ? 'Dues Pending' : 'All Clear'}
        </span>
      </div>

      {/* Outstanding & Electricity Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="hod-card p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5c7167]">
                Total Outstanding
              </p>
              <p className={`text-3xl font-extrabold mt-1 ${totalDue > 0 ? 'text-[#b91c1c]' : 'text-hod-primary'}`}>
                ₹{totalDue.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-[#5c7167] mt-1">
                Monthly Rent: <strong className="text-[#1c2b25]">₹{(summary?.monthlyRent ?? 0).toLocaleString('en-IN')}</strong>
                {summary?.dueDate ? ` • Due: ${summary.dueDate}` : ''}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-hod-soft flex items-center justify-center flex-shrink-0">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>

          <Link to="/tenant/dues" className="btn-primary w-full gap-2">
            <span>{totalDue > 0 ? 'Pay Now / View Payment Details' : 'View Dues Breakdown'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="hod-card p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5c7167]">
                Electricity Summary
              </p>
              <p className="text-2xl font-extrabold text-[#1c2b25] mt-1">
                {summary?.currentMeterReading ?? 0} <span className="text-sm font-semibold text-[#5c7167]">kWh</span>
              </p>
              <p className="text-xs text-[#5c7167] mt-1">
                Paid-Through: <strong className="text-hod-primary">{summary?.paidThroughReading ?? 0} kWh</strong> •
                Rate: <strong>₹{summary?.electricityUnitPrice ?? 10.5}/unit</strong>
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center flex-shrink-0">
              <Zap className="w-5 h-5" />
            </div>
          </div>

          <Link to="/tenant/electricity" className="btn-secondary w-full gap-2">
            <span>View Meter Readings</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Link to="/tenant/history" className="hod-card p-4 hover:border-hod-primary transition-colors flex flex-col items-center text-center gap-2">
          <History className="w-5 h-5 text-hod-primary" />
          <span className="text-xs font-semibold text-[#1c2b25]">Payment History</span>
        </Link>
        <button
          type="button"
          disabled={!latestPayment}
          onClick={() => setShowReceipt(true)}
          className="hod-card p-4 hover:border-hod-primary transition-colors flex flex-col items-center text-center gap-2 disabled:opacity-50"
        >
          <Download className="w-5 h-5 text-hod-primary" />
          <span className="text-xs font-semibold text-[#1c2b25]">Latest Receipt</span>
        </button>
        <Link to="/tenant/complaints" className="hod-card p-4 hover:border-hod-primary transition-colors flex flex-col items-center text-center gap-2">
          <MessageSquareWarning className="w-5 h-5 text-hod-primary" />
          <span className="text-xs font-semibold text-[#1c2b25]">Raise Complaint</span>
        </Link>
        <Link to="/tenant/deposit" className="hod-card p-4 hover:border-hod-primary transition-colors flex flex-col items-center text-center gap-2">
          <ShieldCheck className="w-5 h-5 text-hod-primary" />
          <span className="text-xs font-semibold text-[#1c2b25]">Security Deposit</span>
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="hod-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#1c2b25]">Recent Activity</h2>
          <Link to="/tenant/notifications" className="text-xs font-semibold text-hod-primary hover:underline">
            View All
          </Link>
        </div>

        {latestPayment && (
          <div className="p-3 rounded-xl bg-[#f7faf8] border border-[#e5ece8] flex items-center justify-between gap-2 text-xs">
            <div>
              <p className="font-bold text-[#1c2b25]">
                Payment Received • ₹{latestPayment.amount.toLocaleString('en-IN')}
              </p>
              <p className="text-[#5c7167]">
                {latestPayment.paymentDate} • Receipt #{latestPayment.receiptNumber}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowReceipt(true)}
              className="text-xs font-semibold text-hod-primary hover:underline"
            >
              Receipt
            </button>
          </div>
        )}

        {notifications.map((n) => (
          <div key={n.id} className="p-3 rounded-xl bg-[#f7faf8] border border-[#e5ece8] text-xs">
            <p className="font-semibold text-[#1c2b25]">{n.title}</p>
            <p className="text-[#5c7167] mt-0.5">{n.message}</p>
          </div>
        ))}
      </div>

      <ReceiptPreviewModal
        isOpen={showReceipt}
        onClose={() => setShowReceipt(false)}
        receiptEndpoint={latestPayment ? `/tenant/history/${latestPayment.id}/receipt` : null}
        receiptNumber={latestPayment?.receiptNumber}
      />
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  FileText,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { ownerApi } from '@/owner/api/ownerApi';
import {
  CalendarMonthEntry,
  CalendarMonthStatus,
  PaymentCalendarResponse,
} from '@/owner/types';
import { ResponsiveDialog } from '@/owner/components/ResponsiveDialog';
import { ReceiptPreviewModal } from '@/shared/components/ReceiptPreviewModal';
import { RecordCollectionModal } from '@/owner/components/RecordCollectionModal';

interface PaymentCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  scope: 'ROOM' | 'TENANT';
  targetId: string | null;
  onPaymentRecorded?: () => void;
}

const STATUS_STYLE: Record<
  CalendarMonthStatus,
  { label: string; badgeClass: string; cardClass: string }
> = {
  PAID: {
    label: 'Paid',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800',
    cardClass: 'border-emerald-200/80 bg-emerald-50/40 dark:bg-emerald-950/20 dark:border-emerald-800/50',
  },
  OUTSTANDING: {
    label: 'Outstanding',
    badgeClass: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-950/60 dark:text-red-200 dark:border-red-800',
    cardClass: 'border-red-200/90 bg-red-50/50 dark:bg-red-950/20 dark:border-red-800/50',
  },
  PARTIALLY_PAID: {
    label: 'Partial',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800',
    cardClass: 'border-amber-200/90 bg-amber-50/50 dark:bg-amber-950/20 dark:border-amber-800/50',
  },
  ADVANCE_PAID: {
    label: 'Advance Paid',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800',
    cardClass: 'border-blue-200/90 bg-blue-50/50 dark:bg-blue-950/20 dark:border-blue-800/50',
  },
  UPCOMING: {
    label: 'Upcoming',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    cardClass: 'border-[var(--border-color)] bg-[var(--card-background)]',
  },
  VACANT: {
    label: 'Vacant',
    badgeClass: 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800/60 dark:text-gray-400 dark:border-gray-700',
    cardClass: 'border-[var(--border-color)] bg-[var(--surface-background)] opacity-70',
  },
};

export const PaymentCalendarModal: React.FC<PaymentCalendarModalProps> = ({
  isOpen,
  onClose,
  scope,
  targetId,
  onPaymentRecorded,
}) => {
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [data, setData] = useState<PaymentCalendarResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<CalendarMonthEntry | null>(null);
  const [receiptTarget, setReceiptTarget] = useState<{ id: string; receiptNumber: string } | null>(null);
  const [collectTarget, setCollectTarget] = useState<{
    allocationType: 'REGULAR' | 'ADVANCE_RENT';
    advanceMonth?: string;
  } | null>(null);

  const fetchCalendar = async () => {
    if (!targetId) return;
    setLoading(true);
    setError('');
    try {
      const res =
        scope === 'ROOM'
          ? await ownerApi.getRoomPaymentCalendar(targetId, year)
          : await ownerApi.getTenantPaymentCalendar(targetId, year);
      setData(res);
      if (selectedMonth) {
        const refreshed = res.months.find((m) => m.monthKey === selectedMonth.monthKey) || null;
        setSelectedMonth(refreshed);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load payment calendar.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && targetId) {
      setSelectedMonth(null);
      fetchCalendar();
    }
  }, [isOpen, targetId, year, scope]);

  return (
    <>
      <ResponsiveDialog
        isOpen={isOpen}
        onClose={onClose}
        title="Monthly Payment Calendar"
        subtitle={
          data
            ? `${data.propertyName} • ${data.floor} • Room ${data.roomNumber || '—'}${
                data.tenantName ? ` • ${data.tenantName}` : ''
              }`
            : 'Month-wise rent, maintenance, and advance tracking'
        }
        icon={<Calendar className="w-5 h-5" />}
        maxWidthClass="max-w-5xl"
      >
        {loading && !data ? (
          <div className="py-16 flex items-center justify-center gap-2 text-sm text-[var(--text-muted)]">
            <RefreshCw className="w-4 h-4 animate-spin text-[var(--primary)]" />
            <span>Loading {year} payment calendar...</span>
          </div>
        ) : error ? (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        ) : data ? (
          <div className="space-y-4">
            {/* Calendar Header & Year Switcher */}
            <div className="p-3.5 rounded-xl border border-[var(--border-color)] bg-[var(--surface-background)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                <span>
                  <span className="text-[var(--text-muted)]">Monthly Rent: </span>
                  <strong className="text-[var(--text-primary)]">
                    ₹{data.monthlyRent.toLocaleString('en-IN')}
                  </strong>
                </span>
                <span>
                  <span className="text-[var(--text-muted)]">Maintenance: </span>
                  <strong className="text-[var(--text-primary)]">
                    ₹{data.monthlyMaintenance.toLocaleString('en-IN')}
                  </strong>
                </span>
                <span>
                  <span className="text-[var(--text-muted)]">Due Day: </span>
                  <strong className="text-[var(--text-primary)]">{data.dueDay}th of month</strong>
                </span>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => setYear((y) => y - 1)}
                  aria-label="Previous Year"
                  className="w-9 h-9 rounded-lg border border-[var(--border-color)] bg-[var(--card-background)] flex items-center justify-center hover:bg-[var(--surface-background)]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="min-w-[64px] text-center text-sm font-extrabold text-[var(--text-primary)]">
                  {year}
                </span>
                <button
                  type="button"
                  onClick={() => setYear((y) => y + 1)}
                  aria-label="Next Year"
                  className="w-9 h-9 rounded-lg border border-[var(--border-color)] bg-[var(--card-background)] flex items-center justify-center hover:bg-[var(--surface-background)]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Yearly Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-xl border border-[var(--border-color)] bg-[var(--card-background)]">
                <p className="text-[11px] text-[var(--text-muted)] font-medium">Total Rent &amp; Charges</p>
                <p className="text-base font-extrabold text-[var(--text-primary)] mt-0.5">
                  ₹{data.totalRentAndCharges.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-3 rounded-xl border border-[var(--border-color)] bg-[var(--card-background)]">
                <p className="text-[11px] text-[var(--text-muted)] font-medium">Total Paid</p>
                <p className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  ₹{data.totalPaid.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-3 rounded-xl border border-[var(--border-color)] bg-[var(--card-background)]">
                <p className="text-[11px] text-[var(--text-muted)] font-medium">Matured Outstanding</p>
                <p className="text-base font-extrabold text-red-600 dark:text-red-400 mt-0.5">
                  ₹{data.totalMaturedOutstanding.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-3 rounded-xl border border-[var(--border-color)] bg-[var(--card-background)]">
                <p className="text-[11px] text-[var(--text-muted)] font-medium">Future Advance Paid</p>
                <p className="text-base font-extrabold text-blue-600 dark:text-blue-400 mt-0.5">
                  ₹{data.futureAdvancePaid.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {/* 12-Month Responsive Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {data.months.map((m) => {
                const st = STATUS_STYLE[m.status] || STATUS_STYLE.UPCOMING;
                const isSelected = selectedMonth?.monthKey === m.monthKey;
                return (
                  <button
                    key={m.monthKey}
                    type="button"
                    onClick={() => setSelectedMonth(m)}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-2 ${
                      st.cardClass
                    } ${isSelected ? 'ring-2 ring-[var(--primary)] shadow-md' : 'hover:shadow-sm'}`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-sm font-bold text-[var(--text-primary)]">{m.shortLabel}</span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${st.badgeClass}`}
                      >
                        {m.status === 'ADVANCE_PAID' && m.partialAdvance ? 'Partial Adv' : st.label}
                      </span>
                    </div>

                    {m.status === 'VACANT' ? (
                      <p className="text-xs text-[var(--text-muted)]">No active occupancy</p>
                    ) : (
                      <div className="space-y-0.5 text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-[var(--text-muted)]">Payable:</span>
                          <span className="font-semibold text-[var(--text-primary)]">
                            ₹{m.totalPayable.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[var(--text-muted)]">Paid:</span>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            ₹{m.paidAmount.toLocaleString('en-IN')}
                          </span>
                        </div>
                        {m.outstandingAmount > 0 && (
                          <div className="flex justify-between">
                            <span className="text-[var(--text-muted)]">Due:</span>
                            <span className="font-bold text-red-600 dark:text-red-400">
                              ₹{m.outstandingAmount.toLocaleString('en-IN')}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected Month Detail Drawer / Panel */}
            {selectedMonth && (
              <div className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--surface-background)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2.5">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                      {selectedMonth.status === 'PAID' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      {selectedMonth.status === 'ADVANCE_PAID' && <Sparkles className="w-4 h-4 text-blue-600" />}
                      {(selectedMonth.status === 'OUTSTANDING' || selectedMonth.status === 'PARTIALLY_PAID') && (
                        <Clock className="w-4 h-4 text-amber-600" />
                      )}
                      <span>{selectedMonth.monthLabel} Details</span>
                    </h3>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Due Date: {selectedMonth.dueDate}
                      {selectedMonth.paymentDates.length > 0
                        ? ` • Paid on: ${selectedMonth.paymentDates.join(', ')}`
                        : ''}
                    </p>
                  </div>

                  {/* Quick Collect / Collect Advance CTA */}
                  {(selectedMonth.status === 'OUTSTANDING' || selectedMonth.status === 'PARTIALLY_PAID') &&
                    data.tenantId && (
                      <button
                        type="button"
                        onClick={() => setCollectTarget({ allocationType: 'REGULAR' })}
                        className="btn-primary text-xs py-2 px-3 min-h-[38px] gap-1.5"
                      >
                        <IndianRupee className="w-3.5 h-3.5" />
                        <span>Collect Payment</span>
                      </button>
                    )}

                  {(selectedMonth.status === 'UPCOMING' ||
                    (selectedMonth.status === 'ADVANCE_PAID' && selectedMonth.partialAdvance)) &&
                    data.tenantId && (
                      <button
                        type="button"
                        onClick={() =>
                          setCollectTarget({
                            allocationType: 'ADVANCE_RENT',
                            advanceMonth: selectedMonth.monthKey,
                          })
                        }
                        className="btn-primary text-xs py-2 px-3 min-h-[38px] gap-1.5"
                      >
                        <IndianRupee className="w-3.5 h-3.5" />
                        <span>Collect Advance</span>
                      </button>
                    )}
                </div>

                {selectedMonth.status === 'VACANT' ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    Room was vacant during {selectedMonth.monthLabel}.
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="p-2 rounded-lg bg-[var(--card-background)] border border-[var(--border-color)]">
                        <p className="text-[10px] text-[var(--text-muted)]">Base Rent</p>
                        <p className="font-bold">₹{selectedMonth.baseRent.toLocaleString('en-IN')}</p>
                      </div>
                      <div className="p-2 rounded-lg bg-[var(--card-background)] border border-[var(--border-color)]">
                        <p className="text-[10px] text-[var(--text-muted)]">Sweeper + Water</p>
                        <p className="font-bold">
                          ₹{selectedMonth.cleaningCharges.toLocaleString('en-IN')} + ₹
                          {selectedMonth.waterCharges.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div className="p-2 rounded-lg bg-[var(--card-background)] border border-[var(--border-color)]">
                        <p className="text-[10px] text-[var(--text-muted)]">Electricity / Other</p>
                        <p className="font-bold">
                          ₹{selectedMonth.electricityCharges.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div className="p-2 rounded-lg bg-[var(--card-background)] border border-[var(--border-color)]">
                        <p className="text-[10px] text-[var(--text-muted)]">Advance Adjusted</p>
                        <p className="font-bold text-blue-600 dark:text-blue-400">
                          ₹{selectedMonth.advanceAdjusted.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    {selectedMonth.occupancies.length > 1 && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                          Occupancy Breakup
                        </p>
                        {selectedMonth.occupancies.map((occ) => (
                          <div
                            key={occ.tenantId}
                            className="p-2 rounded-lg bg-[var(--card-background)] border border-[var(--border-color)] flex items-center justify-between text-xs"
                          >
                            <span>
                              <strong>{occ.tenantName}</strong> (Room {occ.roomNumber})
                            </span>
                            <span>
                              Paid ₹{occ.paidAmount.toLocaleString('en-IN')} / ₹
                              {occ.rentAmount.toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedMonth.transactions.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                          Related Collection Transactions
                        </p>
                        {selectedMonth.transactions.map((tx) => (
                          <div
                            key={`${tx.paymentId}-${tx.receiptNumber}`}
                            className="p-2.5 rounded-lg bg-[var(--card-background)] border border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <p className="font-bold text-[var(--text-primary)]">
                                ₹{tx.amount.toLocaleString('en-IN')} • {tx.paymentMode}
                              </p>
                              <p className="text-[11px] text-[var(--text-muted)]">
                                {tx.paymentDate} • Receipt #{tx.receiptNumber}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setReceiptTarget({ id: tx.paymentId, receiptNumber: tx.receiptNumber })
                              }
                              className="btn-secondary text-xs py-1.5 px-2.5 min-h-[34px] gap-1"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Receipt</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        ) : null}
      </ResponsiveDialog>

      <ReceiptPreviewModal
        isOpen={!!receiptTarget}
        onClose={() => setReceiptTarget(null)}
        receiptEndpoint={receiptTarget ? `/owner/collections/${receiptTarget.id}/receipt` : null}
        receiptNumber={receiptTarget?.receiptNumber}
      />

      {collectTarget && data && (
        <RecordCollectionModal
          isOpen={!!collectTarget}
          onClose={() => setCollectTarget(null)}
          onSuccess={() => {
            fetchCalendar();
            onPaymentRecorded?.();
          }}
          initialPropertyId={data.propertyId}
          initialRoomId={data.roomId}
          initialTenantId={data.tenantId}
          initialAllocationType={collectTarget.allocationType}
          initialAdvanceMonth={collectTarget.advanceMonth}
        />
      )}
    </>
  );
};

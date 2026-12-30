import React, { useState } from 'react';
import { X, Receipt, Download, FileText, CheckCircle2, AlertTriangle, ShieldAlert, ArrowDownLeft, Clock, UserCheck } from 'lucide-react';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { Payment } from '@/owner/types';

interface CollectionDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment: Payment | null;
  onPaymentUpdated?: () => void;
}

export const CollectionDetailModal: React.FC<CollectionDetailModalProps> = ({
  isOpen,
  onClose,
  payment,
  onPaymentUpdated,
}) => {
  const [downloading, setDownloading] = useState(false);
  const [reversalOpen, setReversalOpen] = useState(false);
  const [reversalReason, setReversalReason] = useState('');
  const [reversing, setReversing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [currentPayment, setCurrentPayment] = useState<Payment | null>(payment);

  React.useEffect(() => {
    setCurrentPayment(payment);
    setReversalOpen(false);
    setReversalReason('');
    setErrorMessage('');
  }, [payment]);

  if (!isOpen || !currentPayment) return null;

  const handleDownloadProof = async () => {
    setDownloading(true);
    setErrorMessage('');
    try {
      const { blob, filename } = await api.downloadPaymentAttachment(currentPayment.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || `payment-proof-${currentPayment.receiptNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to download payment proof');
    } finally {
      setDownloading(false);
    }
  };

  const handleConfirmReversal = async () => {
    if (!reversalReason.trim()) {
      setErrorMessage('Please provide an audited reason for payment reversal');
      return;
    }
    setReversing(true);
    setErrorMessage('');
    try {
      const updated = await api.reversePayment(currentPayment.id, reversalReason.trim());
      setCurrentPayment(updated);
      setReversalOpen(false);
      if (onPaymentUpdated) onPaymentUpdated();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to reverse payment');
    } finally {
      setReversing(false);
    }
  };

  const allocations = currentPayment.allocations || [];
  const totalAllocated = allocations.reduce((sum, item) => sum + (item.allocatedAmount || 0), 0);
  const unallocated = currentPayment.unallocatedCredit || Math.max(0, currentPayment.amount - totalAllocated);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl border border-[#e5ece8] relative my-auto max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#e5ece8]">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#165b33]/10 text-[#165b33] flex items-center justify-center font-bold">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-[#1c2b25]">Receipt #{currentPayment.receiptNumber}</h2>
                {currentPayment.isReversed ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800">
                    REVERSED
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    RECORDED
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5c7167]">
                Recorded on {currentPayment.paymentDate} • Logged by {currentPayment.recordedByName || 'Staff Member'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#5c7167] hover:text-[#1c2b25] p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2 text-xs text-red-700">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Reversal Audit Notice */}
        {currentPayment.isReversed && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800">
            <div className="flex items-center space-x-1.5 font-bold mb-1">
              <ShieldAlert className="w-4 h-4 text-red-600" />
              <span>Audited Reversal Notice</span>
            </div>
            <p><strong>Reason:</strong> {currentPayment.reversalReason || 'Transaction adjustment'}</p>
            <p className="text-[11px] text-red-600 mt-0.5">
              Reversed on {currentPayment.reversedAt} by {currentPayment.reversedBy || 'Authorized Manager'}
            </p>
          </div>
        )}

        {/* Financial KPI Summary Cards */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 bg-[#f7faf8] border border-[#e5ece8] rounded-xl">
            <span className="text-[10px] uppercase font-semibold text-[#5c7167]">Amount Received</span>
            <p className="text-base font-bold text-[#1c2b25] mt-0.5">₹{currentPayment.amount.toLocaleString('en-IN')}</p>
            <span className="text-[10px] text-[#5c7167]">{currentPayment.paymentMode || currentPayment.paymentMethod || 'UPI'}</span>
          </div>

          <div className="p-3 bg-[#f7faf8] border border-[#e5ece8] rounded-xl">
            <span className="text-[10px] uppercase font-semibold text-[#5c7167]">Allocated</span>
            <p className="text-base font-bold text-[#165b33] mt-0.5">₹{totalAllocated.toLocaleString('en-IN')}</p>
            <span className="text-[10px] text-[#5c7167]">Applied to bills</span>
          </div>

          <div className="p-3 bg-[#f7faf8] border border-[#e5ece8] rounded-xl">
            <span className="text-[10px] uppercase font-semibold text-[#5c7167]">Unallocated Credit</span>
            <p className="text-base font-bold text-emerald-700 mt-0.5">₹{unallocated.toLocaleString('en-IN')}</p>
            <span className="text-[10px] text-[#5c7167]">Advance wallet</span>
          </div>

          <div className="p-3 bg-[#f7faf8] border border-[#e5ece8] rounded-xl">
            <span className="text-[10px] uppercase font-semibold text-[#5c7167]">Remaining Due</span>
            <p className="text-base font-bold text-[#1c2b25] mt-0.5">
              ₹{(currentPayment.remainingBalance || 0).toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-[#5c7167]">Tenant balance</span>
          </div>
        </div>

        {/* Tenant & Property Overview Info */}
        <div className="mt-4 p-3 bg-white border border-[#e5ece8] rounded-xl space-y-2 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <span className="text-[#5c7167]">Tenant:</span>{' '}
              <strong className="text-[#1c2b25]">{currentPayment.tenantName}</strong>
            </div>
            <div>
              <span className="text-[#5c7167]">Property:</span>{' '}
              <strong className="text-[#1c2b25]">{currentPayment.propertyName || 'Property'}</strong>
            </div>
            <div>
              <span className="text-[#5c7167]">Room & Floor:</span>{' '}
              <strong className="text-[#1c2b25]">
                Room {currentPayment.roomNumber || 'N/A'}{currentPayment.floor ? ` (${currentPayment.floor})` : ''}
              </strong>
            </div>
            <div>
              <span className="text-[#5c7167]">Transaction Ref / UTR:</span>{' '}
              <strong className="text-[#1c2b25]">{currentPayment.referenceNumber || 'N/A'}</strong>
            </div>
          </div>
          {currentPayment.notes && (
            <div className="pt-2 border-t border-[#e5ece8]">
              <span className="text-[#5c7167]">Remarks:</span>{' '}
              <span className="text-[#1c2b25]">{currentPayment.notes}</span>
            </div>
          )}
        </div>

        {/* Electricity Reading Impact (when applicable) */}
        {(currentPayment.electricityAmount || 0) > 0 && (
          <div className="mt-4 p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs space-y-1.5">
            <div className="font-bold text-amber-900">Electricity Allocation & Reading Impact</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <span className="text-amber-700">Unit Price:</span>{' '}
                <strong>₹{currentPayment.electricityUnitPrice || 0}/unit</strong>
              </div>
              <div>
                <span className="text-amber-700">Prev Reading:</span>{' '}
                <strong>{currentPayment.previousElectricityReading ?? 0}</strong>
              </div>
              <div>
                <span className="text-amber-700">Units Allocated:</span>{' '}
                <strong>{currentPayment.electricityUnits ?? 0}</strong>
              </div>
              <div>
                <span className="text-amber-700">New Reading:</span>{' '}
                <strong>{currentPayment.calculatedNewReading ?? 0}</strong>
              </div>
            </div>
          </div>
        )}

        {/* Detailed Allocation Breakdown Table */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-[#1c2b25] uppercase tracking-wider">
              Persisted Allocation Breakdown
            </h3>
            <span className="text-[10px] text-[#5c7167]">Audited Ledger Entry</span>
          </div>

          <div className="border border-[#e5ece8] rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f7faf8] text-[#5c7167] text-[10px] uppercase border-b border-[#e5ece8]">
                <tr>
                  <th className="py-2 px-3 font-semibold">Charge Type</th>
                  <th className="py-2 px-3 font-semibold">Calculation / Rate</th>
                  <th className="py-2 px-3 font-semibold">Invoice Ref</th>
                  <th className="py-2 px-3 font-semibold text-right">Allocated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5ece8]">
                {allocations.length > 0 ? (
                  allocations.map((item, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/50">
                      <td className="py-2 px-3 font-medium text-[#1c2b25]">{item.chargeType}</td>
                      <td className="py-2 px-3 text-[#5c7167] text-[11px]">{item.calculation}</td>
                      <td className="py-2 px-3 text-[#5c7167] text-[11px]">{item.billInvoiceNumber || 'INV-SETTLE'}</td>
                      <td className="py-2 px-3 text-right font-bold text-[#165b33]">
                        ₹{item.allocatedAmount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-3 px-3 text-center text-[#5c7167] text-xs">
                      No itemized allocations attached. Full amount settled toward tenant outstanding balance.
                    </td>
                  </tr>
                )}
                {unallocated > 0 && (
                  <tr className="bg-emerald-50 text-emerald-900 font-semibold">
                    <td className="py-2 px-3">Unallocated Credit</td>
                    <td className="py-2 px-3 text-[11px]" colSpan={2}>Retained as credit for subsequent bills</td>
                    <td className="py-2 px-3 text-right text-emerald-700">₹{unallocated.toLocaleString('en-IN')}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Attached Proof of Payment */}
        <div className="mt-4 p-3 bg-[#f7faf8] border border-[#e5ece8] rounded-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-[#165b33]" />
              <span className="text-xs font-semibold text-[#1c2b25]">Payment Proof Attachment</span>
            </div>
            {currentPayment.hasAttachment ? (
              <button
                onClick={handleDownloadProof}
                disabled={downloading}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#165b33] hover:bg-[#134e2c] text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{downloading ? 'Downloading...' : 'View / Download Proof'}</span>
              </button>
            ) : (
              <span className="text-xs text-[#5c7167]">No proof attached</span>
            )}
          </div>
          {currentPayment.attachmentFilename && (
            <p className="text-[11px] text-[#5c7167] mt-1">Filename: {currentPayment.attachmentFilename}</p>
          )}
        </div>

        {/* Audited Reversal Workflow */}
        {!currentPayment.isReversed && (
          <div className="mt-4 pt-3 border-t border-[#e5ece8]">
            {!reversalOpen ? (
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#5c7167]">Need to correct an erroneous payment?</span>
                <button
                  type="button"
                  onClick={() => setReversalOpen(true)}
                  className="px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold rounded-xl transition-colors"
                >
                  Audited Reversal / Adjustment
                </button>
              </div>
            ) : (
              <div className="p-3 bg-red-50/70 border border-red-200 rounded-xl space-y-2">
                <div className="flex items-center space-x-1.5 text-red-800 text-xs font-bold">
                  <ShieldAlert className="w-4 h-4 text-red-600" />
                  <span>Confirm Audited Payment Reversal</span>
                </div>
                <p className="text-[11px] text-red-700">
                  This will reopen the settled bills and restore the tenant balance. An audit entry will be permanently logged.
                </p>
                <input
                  type="text"
                  placeholder="Enter reversal reason (e.g. Cheque bounced / Duplicate payment entry)"
                  value={reversalReason}
                  onChange={(e) => setReversalReason(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-white border border-red-300 rounded-lg focus:outline-none focus:border-red-500"
                />
                <div className="flex items-center justify-end space-x-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setReversalOpen(false)}
                    className="px-3 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmReversal}
                    disabled={reversing || !reversalReason.trim()}
                    className="px-4 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors"
                  >
                    {reversing ? 'Reversing...' : 'Confirm Reversal'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-[#e5ece8] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-[#1c2b25] text-xs font-semibold rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

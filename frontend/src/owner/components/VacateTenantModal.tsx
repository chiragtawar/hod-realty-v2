import React, { useState, useEffect } from 'react';
import { X, LogOut, Calendar, AlertTriangle, CheckCircle2, DollarSign, Zap, Shield, ArrowRight, ArrowLeft, RefreshCw } from 'lucide-react';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { FullTenantProfileResponse, VacatePreviewResponse } from '@/owner/types';

interface VacateTenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  tenantId: string | null;
  onSuccess: () => void;
}

export const VacateTenantModal: React.FC<VacateTenantModalProps> = ({
  isOpen,
  onClose,
  tenantId,
  onSuccess,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [profile, setProfile] = useState<FullTenantProfileResponse | null>(null);

  // Settlement Inputs
  const [moveOutDate, setMoveOutDate] = useState(new Date().toISOString().split('T')[0]);
  const [finalMeterReading, setFinalMeterReading] = useState<number | ''>('');
  const [prorateRent, setProrateRent] = useState(true);
  const [damageDeductions, setDamageDeductions] = useState<number | ''>(0);
  const [deductionNotes, setDeductionNotes] = useState('');

  // Settlement Calculation Result
  const [settlementPreview, setSettlementPreview] = useState<VacatePreviewResponse | null>(null);

  useEffect(() => {
    if (isOpen && tenantId) {
      setStep(1);
      setErrorMessage('');
      setSuccessMessage('');
      setDamageDeductions(0);
      setDeductionNotes('');
      loadData(tenantId);
    } else {
      setProfile(null);
      setSettlementPreview(null);
    }
  }, [isOpen, tenantId]);

  const loadData = async (id: string) => {
    setLoadingProfile(true);
    try {
      const res = await api.getFullTenantProfile(id);
      setProfile(res);
      // Run initial preview
      fetchPreview(id, moveOutDate, undefined, 0, '', true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to fetch tenancy details');
    } finally {
      setLoadingProfile(false);
    }
  };

  const fetchPreview = async (
    tId: string,
    mDate: string,
    reading?: number,
    deductions?: number,
    notes?: string,
    prorate?: boolean
  ) => {
    setCalculating(true);
    try {
      const preview = await api.previewVacate(tId, {
        moveOutDate: mDate,
        finalMeterReading: reading,
        damageDeduction: deductions || 0,
        deductionNotes: notes,
        prorateRent: prorate,
      });
      setSettlementPreview(preview);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to calculate settlement preview');
    } finally {
      setCalculating(false);
    }
  };

  const handleRecalculate = () => {
    if (!tenantId) return;
    fetchPreview(
      tenantId,
      moveOutDate,
      typeof finalMeterReading === 'number' ? finalMeterReading : undefined,
      typeof damageDeductions === 'number' ? damageDeductions : 0,
      deductionNotes,
      prorateRent
    );
  };

  const handleConfirmVacate = async () => {
    if (!tenantId) return;
    setSubmitting(true);
    setErrorMessage('');
    try {
      const res = await api.confirmVacate(tenantId, {
        moveOutDate,
        finalMeterReading: typeof finalMeterReading === 'number' ? finalMeterReading : undefined,
        damageDeduction: typeof damageDeductions === 'number' ? damageDeductions : 0,
        deductionNotes,
        prorateRent,
      });
      setSuccessMessage(res.message || 'Tenancy ended successfully and room released.');
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1400);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to complete vacating process');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const tenant = profile?.tenant;
  const room = profile?.room;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl border border-[#e5ece8] relative my-auto max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#e5ece8]">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
              <LogOut className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#1c2b25]">Vacate Room & End Tenancy</h2>
              <p className="text-xs text-[#5c7167]">
                Room {tenant?.roomNumber || 'N/A'} • {tenant?.fullName || 'Tenant'}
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

        {/* Stepper Indicator */}
        <div className="mt-4 flex items-center justify-between px-2 sm:px-6">
          <div className="flex items-center space-x-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
              step >= 1 ? 'bg-[#165b33] text-white' : 'bg-gray-100 text-gray-500'
            }`}>
              1
            </div>
            <span className={`text-xs font-semibold ${step >= 1 ? 'text-[#1c2b25]' : 'text-gray-400'}`}>
              Review Tenancy
            </span>
          </div>
          <div className="w-12 h-0.5 bg-gray-200" />
          <div className="flex items-center space-x-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
              step >= 2 ? 'bg-[#165b33] text-white' : 'bg-gray-100 text-gray-500'
            }`}>
              2
            </div>
            <span className={`text-xs font-semibold ${step >= 2 ? 'text-[#1c2b25]' : 'text-gray-400'}`}>
              Final Settlement
            </span>
          </div>
          <div className="w-12 h-0.5 bg-gray-200" />
          <div className="flex items-center space-x-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
              step >= 3 ? 'bg-[#165b33] text-white' : 'bg-gray-100 text-gray-500'
            }`}>
              3
            </div>
            <span className={`text-xs font-semibold ${step >= 3 ? 'text-[#1c2b25]' : 'text-gray-400'}`}>
              Confirm Vacate
            </span>
          </div>
        </div>

        {/* Feedback Banners */}
        {errorMessage && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2 text-xs text-red-700">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center space-x-2 text-xs text-emerald-800 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {loadingProfile && (
          <div className="py-12 flex flex-col items-center justify-center space-y-2 text-xs text-[#5c7167]">
            <RefreshCw className="w-6 h-6 animate-spin text-[#165b33]" />
            <span>Loading active tenancy records...</span>
          </div>
        )}

        {!loadingProfile && profile && (
          <div className="mt-4">
            {/* STEP 1: REVIEW CURRENT TENANCY */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="p-3 bg-[#f7faf8] border border-[#e5ece8] rounded-xl grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[#5c7167]">Tenant:</span>{' '}
                    <strong className="text-[#1c2b25] block sm:inline">{tenant?.fullName}</strong>
                  </div>
                  <div>
                    <span className="text-[#5c7167]">Phone:</span>{' '}
                    <strong className="text-[#1c2b25] block sm:inline">{tenant?.phone}</strong>
                  </div>
                  <div>
                    <span className="text-[#5c7167]">Room & Property:</span>{' '}
                    <strong className="text-[#1c2b25] block sm:inline">
                      Room {tenant?.roomNumber} ({tenant?.propertyName})
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#5c7167]">Move-in Date:</span>{' '}
                    <strong className="text-[#1c2b25] block sm:inline">{tenant?.startDate}</strong>
                  </div>
                  <div>
                    <span className="text-[#5c7167]">Agreed Rent:</span>{' '}
                    <strong className="text-[#1c2b25]">₹{(tenant?.monthlyRent || 0).toLocaleString('en-IN')}/mo</strong>
                  </div>
                  <div>
                    <span className="text-[#5c7167]">Security Deposit Held:</span>{' '}
                    <strong className="text-[#165b33]">₹{(tenant?.securityDeposit || 0).toLocaleString('en-IN')}</strong>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1c2b25] mb-1">
                    Proposed Move-Out Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={moveOutDate}
                    onChange={(e) => {
                      setMoveOutDate(e.target.value);
                      fetchPreview(tenant!.id, e.target.value, typeof finalMeterReading === 'number' ? finalMeterReading : undefined, typeof damageDeductions === 'number' ? damageDeductions : 0, deductionNotes, prorateRent);
                    }}
                    required
                    className="w-full text-xs sm:text-sm px-3 py-2 bg-[#f7faf8] border border-[#e5ece8] rounded-xl focus:outline-none focus:border-[#165b33]"
                  />
                </div>

                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 space-y-1">
                  <div className="flex items-center space-x-1.5 font-bold">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Important Tenancy Policy Notice</span>
                  </div>
                  <p>
                    Ending this tenancy will preserve all generated invoices, payments, and document history permanently.
                    Upon confirmation, Room {tenant?.roomNumber} will become available for new tenant move-ins.
                  </p>
                </div>

                <div className="pt-3 border-t border-[#e5ece8] flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex items-center space-x-1.5 px-4 py-2 bg-[#165b33] hover:bg-[#134e2c] text-white text-xs font-bold rounded-xl transition-colors"
                  >
                    <span>Proceed to Final Settlement</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: FINAL SETTLEMENT CALCULATION */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1c2b25] mb-1">
                      Final Electricity Meter Reading
                    </label>
                    <input
                      type="number"
                      step="any"
                      placeholder="e.g. 1450"
                      value={finalMeterReading}
                      onChange={(e) => setFinalMeterReading(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full text-xs sm:text-sm px-3 py-2 bg-[#f7faf8] border border-[#e5ece8] rounded-xl focus:outline-none focus:border-[#165b33]"
                    />
                    <span className="text-[10px] text-[#5c7167]">Leave blank if included in rent</span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1c2b25] mb-1">
                      Damage / Maintenance Deductions (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      placeholder="e.g. 500"
                      value={damageDeductions}
                      onChange={(e) => setDamageDeductions(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full text-xs sm:text-sm px-3 py-2 bg-[#f7faf8] border border-[#e5ece8] rounded-xl focus:outline-none focus:border-[#165b33]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1c2b25] mb-1">
                    Deduction Notes / Handover Inspection Remarks
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Wall painting repair, lost room key"
                    value={deductionNotes}
                    onChange={(e) => setDeductionNotes(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3 py-2 bg-[#f7faf8] border border-[#e5ece8] rounded-xl focus:outline-none focus:border-[#165b33]"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="prorateCheck"
                    checked={prorateRent}
                    onChange={(e) => setProrateRent(e.target.checked)}
                    className="w-4 h-4 text-[#165b33] rounded"
                  />
                  <label htmlFor="prorateCheck" className="text-xs font-medium text-[#1c2b25]">
                    Apply Prorated Rent for partial month stay (based on move-out day)
                  </label>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleRecalculate}
                    className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-[#1c2b25] text-xs font-semibold rounded-lg flex items-center space-x-1"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${calculating ? 'animate-spin' : ''}`} />
                    <span>Recalculate Settlement</span>
                  </button>
                </div>

                {/* Settlement Statement Breakdown */}
                {settlementPreview && (
                  <div className="p-3 bg-gradient-to-br from-[#f7faf8] to-[#eef5f1] border border-[#d2e2d8] rounded-xl space-y-2 text-xs">
                    <h4 className="font-bold text-[#1c2b25] uppercase tracking-wider text-[11px]">
                      Audited Final Settlement Statement
                    </h4>
                    <div className="space-y-1.5 divide-y divide-[#e5ece8]">
                      <div className="flex justify-between pt-1">
                        <span className="text-[#5c7167]">Unpaid Bills & Past Dues:</span>
                        <strong className="text-[#1c2b25]">₹{settlementPreview.unpaidBillsTotal.toLocaleString('en-IN')}</strong>
                      </div>
                      {settlementPreview.proratedRentAmount > 0 && (
                        <div className="flex justify-between pt-1">
                          <span className="text-[#5c7167]">Prorated Current Month Rent:</span>
                          <strong className="text-[#1c2b25]">₹{settlementPreview.proratedRentAmount.toLocaleString('en-IN')}</strong>
                        </div>
                      )}
                      {settlementPreview.electricityCharge > 0 && (
                        <div className="flex justify-between pt-1">
                          <span className="text-[#5c7167]">
                            Final Electricity ({settlementPreview.electricityUnits} units):
                          </span>
                          <strong className="text-[#1c2b25]">₹{settlementPreview.electricityCharge.toLocaleString('en-IN')}</strong>
                        </div>
                      )}
                      <div className="flex justify-between pt-1">
                        <span className="text-[#5c7167]">Security Deposit Held:</span>
                        <strong className="text-[#165b33]">₹{settlementPreview.securityDeposit.toLocaleString('en-IN')}</strong>
                      </div>
                      {settlementPreview.damageDeduction > 0 && (
                        <div className="flex justify-between pt-1 text-red-600">
                          <span>Damage & Handover Deductions:</span>
                          <strong>-₹{settlementPreview.damageDeduction.toLocaleString('en-IN')}</strong>
                        </div>
                      )}
                      <div className="flex justify-between pt-2 border-t border-[#d2e2d8] font-bold text-sm">
                        <span>
                          {settlementPreview.isOwnerPayable ? 'Net Refundable to Tenant:' : 'Net Amount Payable by Tenant:'}
                        </span>
                        <span className={settlementPreview.isOwnerPayable ? 'text-emerald-700' : 'text-amber-700'}>
                          ₹{settlementPreview.finalSettlementAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-[#e5ece8] flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center space-x-1 px-3 py-1.5 text-xs text-[#5c7167] hover:text-[#1c2b25]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="flex items-center space-x-1.5 px-4 py-2 bg-[#165b33] hover:bg-[#134e2c] text-white text-xs font-bold rounded-xl transition-colors"
                  >
                    <span>Proceed to Confirmation</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: CONFIRM VACATING */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="p-4 bg-white border border-[#e5ece8] rounded-xl space-y-2 text-xs">
                  <h4 className="font-bold text-[#1c2b25] text-sm mb-2">Final Summary Confirmation</h4>
                  <p><span className="text-[#5c7167]">Tenant:</span> <strong>{tenant?.fullName}</strong></p>
                  <p><span className="text-[#5c7167]">Room:</span> <strong>Room {tenant?.roomNumber}</strong></p>
                  <p><span className="text-[#5c7167]">Confirmed Move-Out Date:</span> <strong>{moveOutDate}</strong></p>
                  <p>
                    <span className="text-[#5c7167]">Final Settlement Result:</span>{' '}
                    <strong className={settlementPreview?.isOwnerPayable ? 'text-emerald-700' : 'text-amber-700'}>
                      {settlementPreview?.isOwnerPayable
                        ? `Refund ₹${settlementPreview.finalSettlementAmount.toLocaleString('en-IN')} to Tenant`
                        : `Collect ₹${settlementPreview?.finalSettlementAmount.toLocaleString('en-IN')} from Tenant`}
                    </strong>
                  </p>
                  <p><span className="text-[#5c7167]">New Room Status:</span> <strong>Marked as VACANT</strong></p>
                </div>

                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800">
                  <p className="font-semibold">Confirming will immediately:</p>
                  <ul className="list-disc list-inside mt-1 space-y-0.5 text-[11px]">
                    <li>Archive the active tenancy with confirmed move-out timestamp.</li>
                    <li>Update Room {tenant?.roomNumber} occupancy to Vacant.</li>
                    <li>Persist audited settlement breakdown into tenant record.</li>
                  </ul>
                </div>

                <div className="pt-3 border-t border-[#e5ece8] flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    disabled={submitting}
                    className="flex items-center space-x-1 px-3 py-1.5 text-xs text-[#5c7167] hover:text-[#1c2b25]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmVacate}
                    disabled={submitting}
                    className="flex items-center space-x-1.5 px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md transition-colors"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Confirming Closure...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirm Vacate & Release Room</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

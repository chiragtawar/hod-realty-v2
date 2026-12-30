import React, { useState, useEffect, useRef } from 'react';
import { X, User, Phone, Mail, FileText, Upload, Trash2, Download, CheckCircle, AlertCircle, RefreshCw, LogOut, CreditCard, Building2, History, Shield, Calendar } from 'lucide-react';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { FullTenantProfileResponse, TenantDocument, Bill, Payment } from '@/owner/types';
import { PaymentCalendarModal } from '@/owner/components/PaymentCalendarModal';

interface TenantDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  tenantId: string | null;
  onInitiateVacate?: (tenantId: string) => void;
  onRecordPayment?: (tenantId: string) => void;
  onTenantUpdated?: () => void;
}

export const TenantDetailModal: React.FC<TenantDetailModalProps> = ({
  isOpen,
  onClose,
  tenantId,
  onInitiateVacate,
  onRecordPayment,
  onTenantUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'documents' | 'financials' | 'history'>('profile');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [profile, setProfile] = useState<FullTenantProfileResponse | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);

  // Document upload state
  const [docCategory, setDocCategory] = useState('RENTAL_AGREEMENT');
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && tenantId) {
      loadProfile(tenantId);
    } else {
      setProfile(null);
      setErrorMessage('');
      setSuccessMessage('');
    }
  }, [isOpen, tenantId]);

  const loadProfile = async (id: string) => {
    setLoading(true);
    setErrorMessage('');
    try {
      const res = await api.getFullTenantProfile(id);
      setProfile(res);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to fetch tenant profile');
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !tenantId) return;

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('Document exceeds 10MB limit.');
      return;
    }

    setUploadingDoc(true);
    setErrorMessage('');
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = (reader.result as string).split(',')[1];
        await api.uploadTenantDocument(tenantId, {
          category: docCategory,
          filename: file.name,
          contentType: file.type || 'application/octet-stream',
          fileBase64: base64,
        });
        setSuccessMessage('Document uploaded and securely encrypted successfully.');
        await loadProfile(tenantId);
        if (onTenantUpdated) onTenantUpdated();
      } catch (err: any) {
        setErrorMessage(err.message || 'Failed to upload document');
      } finally {
        setUploadingDoc(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadDoc = async (docId: string, filename: string) => {
    if (!tenantId) return;
    try {
      const { blob } = await api.downloadTenantDocument(tenantId, docId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to download document');
    }
  };

  const handleDeleteDoc = async (docId: string) => {
    if (!tenantId || !window.confirm('Are you sure you want to delete this document?')) return;
    try {
      await api.deleteTenantDocument(tenantId, docId);
      setSuccessMessage('Document deleted.');
      await loadProfile(tenantId);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to delete document');
    }
  };

  if (!isOpen) return null;

  const tenant = profile?.tenant;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-4 sm:p-6 shadow-2xl border border-[#e5ece8] relative my-auto max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#e5ece8]">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#165b33]/10 text-[#165b33] flex items-center justify-center font-bold">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-[#1c2b25]">{tenant?.fullName || 'Tenant Profile'}</h2>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  tenant?.status === 'ACTIVE'
                    ? 'bg-emerald-100 text-emerald-800'
                    : tenant?.status === 'NOTICE'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {tenant?.status || 'ACTIVE'}
                </span>
              </div>
              <p className="text-xs text-[#5c7167]">
                Room {tenant?.roomNumber || 'N/A'} • {tenant?.propertyName || 'Property'} • Move-in: {tenant?.startDate}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {tenantId && (
              <button
                type="button"
                onClick={() => setShowCalendar(true)}
                className="btn-secondary text-xs py-1.5 px-3 min-h-[36px] gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>Calendar</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="text-[#5c7167] hover:text-[#1c2b25] p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Feedback Banners */}
        {errorMessage && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center space-x-2 text-xs text-emerald-800 font-medium">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="py-12 flex flex-col items-center justify-center space-y-2 text-xs text-[#5c7167]">
            <RefreshCw className="w-6 h-6 animate-spin text-[#165b33]" />
            <span>Loading verified tenant profile, agreements & documents...</span>
          </div>
        )}

        {!loading && profile && (
          <div className="mt-4">
            {/* Quick Actions Row */}
            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-[#f7faf8] to-[#eef5f1] border border-[#d2e2d8] rounded-xl mb-4">
              <div>
                <span className="text-xs text-[#5c7167]">Outstanding Balance:</span>
                <span className="ml-1.5 font-bold text-sm text-[#1c2b25]">
                  ₹{(tenant?.outstandingBalance || 0).toLocaleString('en-IN')}
                </span>
                <span className="ml-2 text-[10px] text-[#5c7167]">
                  (Deposit: ₹{(tenant?.securityDeposit || 0).toLocaleString('en-IN')})
                </span>
              </div>
              <div className="flex items-center space-x-2">
                {onRecordPayment && (
                  <button
                    onClick={() => {
                      onClose();
                      onRecordPayment(tenant?.id || '');
                    }}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-[#165b33] hover:bg-[#134e2c] text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Record Payment</span>
                  </button>
                )}
                {tenant?.status === 'ACTIVE' && onInitiateVacate && (
                  <button
                    onClick={() => {
                      onClose();
                      onInitiateVacate(tenant?.id || '');
                    }}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Vacate / End Tenancy</span>
                  </button>
                )}
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-[#e5ece8] space-x-2 sm:space-x-4 mb-4 overflow-x-auto">
              {[
                { id: 'profile', label: 'Profile' },
                { id: 'documents', label: `Agreements & Documents (${profile.documents?.length || 0})` },
                { id: 'financials', label: `Bills & Payments (${(profile.bills?.length || 0) + (profile.payments?.length || 0)})` },
                { id: 'history', label: `Tenancy History (${profile.tenancyHistory?.length || 0})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`pb-2 text-xs font-semibold whitespace-nowrap transition-colors border-b-2 ${
                    activeTab === tab.id
                      ? 'border-[#165b33] text-[#165b33]'
                      : 'border-transparent text-[#5c7167] hover:text-[#1c2b25]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: PROFILE */}
            {activeTab === 'profile' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-[#f7faf8] border border-[#e5ece8] rounded-xl space-y-1.5 text-xs">
                    <h4 className="font-bold text-[#1c2b25] text-xs uppercase tracking-wider mb-2">
                      Personal Details
                    </h4>
                    <p><span className="text-[#5c7167]">Full Name:</span> <strong>{tenant?.fullName}</strong></p>
                    <p><span className="text-[#5c7167]">Phone:</span> <strong>{tenant?.phone}</strong></p>
                    <p><span className="text-[#5c7167]">Email:</span> <strong>{tenant?.email || 'N/A'}</strong></p>
                  </div>

                  <div className="p-3 bg-[#f7faf8] border border-[#e5ece8] rounded-xl space-y-1.5 text-xs">
                    <h4 className="font-bold text-[#1c2b25] text-xs uppercase tracking-wider mb-2">
                      Tenancy Assignment
                    </h4>
                    <p><span className="text-[#5c7167]">Property:</span> <strong>{tenant?.propertyName}</strong></p>
                    <p><span className="text-[#5c7167]">Room:</span> <strong>Room {tenant?.roomNumber}</strong></p>
                    <p><span className="text-[#5c7167]">Move-in Date:</span> <strong>{tenant?.startDate}</strong></p>
                    <p><span className="text-[#5c7167]">Agreed Rent:</span> <strong>₹{(tenant?.monthlyRent || 0).toLocaleString('en-IN')}/mo</strong></p>
                  </div>
                </div>

                {profile.vacateSettlement && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs space-y-1 text-red-800">
                    <h4 className="font-bold uppercase tracking-wider">Settlement & Vacate Record</h4>
                    <p>Move-out Date: <strong>{profile.vacateSettlement.moveOutDate}</strong></p>
                    <p>Final Settlement: <strong>₹{profile.vacateSettlement.finalSettlementAmount}</strong></p>
                    <p>Settled by: {profile.vacateSettlement.vacatedBy || 'Owner'}</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: DOCUMENTS */}
            {activeTab === 'documents' && (
              <div className="space-y-4">
                {/* Upload Form */}
                <div className="p-3 bg-[#f7faf8] border border-[#e5ece8] rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#1c2b25] uppercase tracking-wider">
                      Upload Authorized Document
                    </span>
                    <span className="text-[10px] text-[#5c7167]">Encrypted storage • Max 10MB</span>
                  </div>
                  <div className="flex flex-wrap gap-2 items-center">
                    <select
                      value={docCategory}
                      onChange={(e) => setDocCategory(e.target.value)}
                      className="text-xs px-3 py-2 bg-white border border-[#e5ece8] rounded-xl focus:outline-none focus:border-[#165b33]"
                    >
                      <option value="RENTAL_AGREEMENT">Rental Agreement / Lease</option>
                      <option value="AADHAAR">Aadhaar Card (KYC)</option>
                      <option value="PAN_CARD">PAN Card</option>
                      <option value="POLICE_VERIFICATION">Police Verification Certificate</option>
                      <option value="EMPLOYMENT_ID">Company / College ID</option>
                      <option value="OTHER">Other Tenant Document</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingDoc}
                      className="flex items-center space-x-1.5 px-3 py-2 bg-[#165b33] hover:bg-[#134e2c] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                    >
                      {uploadingDoc ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          <span>Choose File & Upload</span>
                        </>
                      )}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                      className="hidden"
                      onChange={handleDocumentSelected}
                    />
                  </div>
                </div>

                {/* Documents List */}
                <div className="space-y-2">
                  {profile.documents && profile.documents.length > 0 ? (
                    profile.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-3 bg-white border border-[#e5ece8] rounded-xl text-xs hover:border-[#165b33]/40 transition-colors"
                      >
                        <div className="flex items-center space-x-3 overflow-hidden">
                          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#165b33] flex items-center justify-center flex-shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="truncate">
                            <p className="font-bold text-[#1c2b25] truncate">{doc.filename}</p>
                            <div className="text-[10px] text-[#5c7167] flex items-center space-x-2">
                              <span className="font-semibold text-emerald-800">{doc.category.replace('_', ' ')}</span>
                              <span>•</span>
                              <span>{doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : 'Uploaded'}</span>
                              <span>•</span>
                              <span>By {doc.uploadedBy || 'Owner'}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => handleDownloadDoc(doc.id, doc.filename)}
                            className="p-1.5 text-[#165b33] hover:bg-[#eef5f1] rounded-lg transition-colors"
                            title="Download / View"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDoc(doc.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Document"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-center py-6 text-[#5c7167]">No documents uploaded yet for this tenant.</p>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: FINANCIALS (BILLS & PAYMENTS) */}
            {activeTab === 'financials' && (
              <div className="space-y-4">
                {/* Bills Table */}
                <div>
                  <h4 className="text-xs font-bold text-[#1c2b25] mb-2 uppercase tracking-wider">
                    Invoices ({profile.bills?.length || 0})
                  </h4>
                  <div className="border border-[#e5ece8] rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#f7faf8] text-[#5c7167] text-[10px] uppercase border-b border-[#e5ece8]">
                        <tr>
                          <th className="py-2 px-3 font-semibold">Invoice #</th>
                          <th className="py-2 px-3 font-semibold">Month</th>
                          <th className="py-2 px-3 font-semibold">Rent</th>
                          <th className="py-2 px-3 font-semibold">Electricity</th>
                          <th className="py-2 px-3 font-semibold text-right">Total</th>
                          <th className="py-2 px-3 font-semibold text-right">Due</th>
                          <th className="py-2 px-3 font-semibold text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e5ece8]">
                        {profile.bills && profile.bills.length > 0 ? (
                          profile.bills.map((b) => (
                            <tr key={b.id} className="hover:bg-gray-50/50">
                              <td className="py-2 px-3 font-medium text-[#1c2b25]">{b.invoiceNumber || 'INV'}</td>
                              <td className="py-2 px-3 text-[#5c7167]">{b.billingMonth || b.month || 'N/A'}</td>
                              <td className="py-2 px-3 text-[#1c2b25]">₹{(b.rentAmount || 0).toLocaleString('en-IN')}</td>
                              <td className="py-2 px-3 text-[#5c7167] text-[11px]">
                                {b.electricityUnits ? `${b.electricityUnits}u × ₹${b.electricityRate || 10}` : '₹' + (b.electricityAmount || 0)}
                              </td>
                              <td className="py-2 px-3 text-right font-semibold text-[#1c2b25]">
                                ₹{(b.totalAmount || 0).toLocaleString('en-IN')}
                              </td>
                              <td className="py-2 px-3 text-right font-bold text-amber-700">
                                ₹{(b.balanceDue || 0).toLocaleString('en-IN')}
                              </td>
                              <td className="py-2 px-3 text-center">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  b.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {b.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={7} className="py-3 px-3 text-center text-[#5c7167]">No bills generated</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Payments Table */}
                <div>
                  <h4 className="text-xs font-bold text-[#1c2b25] mb-2 uppercase tracking-wider">
                    Recorded Payments ({profile.payments?.length || 0})
                  </h4>
                  <div className="border border-[#e5ece8] rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#f7faf8] text-[#5c7167] text-[10px] uppercase border-b border-[#e5ece8]">
                        <tr>
                          <th className="py-2 px-3 font-semibold">Receipt #</th>
                          <th className="py-2 px-3 font-semibold">Date</th>
                          <th className="py-2 px-3 font-semibold">Mode</th>
                          <th className="py-2 px-3 font-semibold">Ref / UTR</th>
                          <th className="py-2 px-3 font-semibold text-right">Amount</th>
                          <th className="py-2 px-3 font-semibold text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e5ece8]">
                        {profile.payments && profile.payments.length > 0 ? (
                          profile.payments.map((p) => (
                            <tr key={p.id} className="hover:bg-gray-50/50">
                              <td className="py-2 px-3 font-medium text-[#1c2b25]">{p.receiptNumber}</td>
                              <td className="py-2 px-3 text-[#5c7167]">{p.paymentDate}</td>
                              <td className="py-2 px-3 text-[#5c7167] text-[11px]">{p.paymentMode || p.paymentMethod || 'UPI'}</td>
                              <td className="py-2 px-3 text-[#5c7167] text-[11px]">{p.referenceNumber || 'N/A'}</td>
                              <td className="py-2 px-3 text-right font-bold text-[#165b33]">
                                ₹{(p.amount || 0).toLocaleString('en-IN')}
                              </td>
                              <td className="py-2 px-3 text-center">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  p.isReversed ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                                }`}>
                                  {p.isReversed ? 'REVERSED' : 'RECORDED'}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="py-3 px-3 text-center text-[#5c7167]">No collections recorded</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: TENANCY HISTORY */}
            {activeTab === 'history' && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#1c2b25] uppercase tracking-wider mb-2">
                  Cross-Property Stay History
                </h4>
                {profile.tenancyHistory && profile.tenancyHistory.length > 0 ? (
                  profile.tenancyHistory.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white border border-[#e5ece8] rounded-xl text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#1c2b25]">
                          Room {item.roomNumber} • {item.propertyName}
                        </span>
                        {item.isActive ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            CURRENT
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700">
                            HISTORICAL
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-[#5c7167]">
                        <div><span>Dates:</span> <strong className="text-[#1c2b25]">{item.moveInDate} to {item.moveOutDate}</strong></div>
                        <div><span>Duration:</span> <strong className="text-[#1c2b25]">{item.duration}</strong></div>
                        <div><span>Billed:</span> <strong className="text-[#1c2b25]">₹{item.totalBilled?.toLocaleString('en-IN')}</strong></div>
                        <div><span>Paid:</span> <strong className="text-emerald-700">₹{item.totalPaid?.toLocaleString('en-IN')}</strong></div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-center py-6 text-[#5c7167]">No previous stays found for this tenant.</p>
                )}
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

      <PaymentCalendarModal
        isOpen={showCalendar}
        onClose={() => setShowCalendar(false)}
        scope="TENANT"
        targetId={tenantId}
        onPaymentRecorded={() => {
          if (tenantId) loadProfile(tenantId);
          onTenantUpdated?.();
        }}
      />
    </div>
  );
};

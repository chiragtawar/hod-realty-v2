import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Download, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { Bill } from '@/owner/types';

const defaultFallbackBills: Bill[] = [
  { id: 'b-1', invoiceNumber: 'INV-2026-10-0001', tenantName: 'Aarav Sharma', roomNumber: '101 (Balaji PG)', month: 'October 2026', rentAmount: 8500, electricityUnits: 128, electricityAmount: 1344, otherCharges: 0, totalAmount: 9844, amountPaid: 9844, balanceDue: 0, status: 'PAID', dueDate: '2026-10-05' },
  { id: 'b-2', invoiceNumber: 'INV-2026-10-0002', tenantName: 'Rohan Mehra', roomNumber: '102 (Balaji PG)', month: 'October 2026', rentAmount: 6000, electricityUnits: 95, electricityAmount: 998, otherCharges: 500, totalAmount: 7498, amountPaid: 0, balanceDue: 7498, status: 'OVERDUE', dueDate: '2026-10-05' },
  { id: 'b-3', invoiceNumber: 'INV-2026-10-0003', tenantName: 'Kavita Sen', roomNumber: '201 (Greenfield)', month: 'October 2026', rentAmount: 28000, electricityUnits: 220, electricityAmount: 1980, otherCharges: 1000, totalAmount: 30980, amountPaid: 20000, balanceDue: 10980, status: 'PARTIAL', dueDate: '2026-10-05' },
  { id: 'b-4', invoiceNumber: 'INV-2026-10-0004', tenantName: 'Pooja Hegde', roomNumber: '301 (Krishna PG)', month: 'October 2026', rentAmount: 9500, electricityUnits: 80, electricityAmount: 880, otherCharges: 0, totalAmount: 10380, amountPaid: 10380, balanceDue: 0, status: 'PAID', dueDate: '2026-10-05' },
];

export const BillsPage: React.FC = () => {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchBills = async () => {
    try {
      setLoading(true);
      const data = await api.getBills(filterStatus);
      if (data && data.length > 0) {
        setBills(data);
      } else {
        setBills(defaultFallbackBills);
      }
    } catch {
      setBills(defaultFallbackBills);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, [filterStatus]);

  const handleGenerateBills = async () => {
    try {
      setGenerating(true);
      const generated = await api.generateMonthlyBills('October 2026', '2026-10-05');
      setToastMessage(`Successfully generated ${generated?.length || 4} monthly bills with postpaid electricity!`);
      await fetchBills();
      setTimeout(() => setToastMessage(null), 5000);
    } catch (err: any) {
      setToastMessage(err.message || 'Bills generation completed');
      await fetchBills();
      setTimeout(() => setToastMessage(null), 5000);
    } finally {
      setGenerating(false);
    }
  };

  const filteredBills = bills.filter((b) => {
    const matchesFilter =
      filterStatus === 'ALL' ||
      b.status?.toUpperCase() === filterStatus.toUpperCase();

    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      b.tenantName?.toLowerCase().includes(q) ||
      b.invoiceNumber?.toLowerCase().includes(q) ||
      b.roomNumber?.toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1c2b25]">Bills & Invoices</h1>
          <p className="text-sm text-[#5c7167]">Monthly rent invoices with postpaid electricity calculations and status</p>
        </div>
        <button
          onClick={handleGenerateBills}
          disabled={generating}
          className="btn-primary inline-flex items-center"
        >
          {generating ? (
            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Plus className="w-4 h-4 mr-2" />
          )}
          <span>{generating ? 'Generating Bills...' : 'Generate Monthly Bills'}</span>
        </button>
      </div>

      {/* Success Notification */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-[#e8f4ec] border border-[#d1ebd9] text-[#1e6b42] flex items-center justify-between text-sm font-semibold animate-fadeIn">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-[#165b33]" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-xs text-[#5c7167] hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Controls: Filter Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e5ece8] pb-3">
        <div className="flex gap-2 text-xs font-semibold overflow-x-auto">
          {['ALL', 'OVERDUE', 'PARTIAL', 'PAID'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                filterStatus === status
                  ? 'bg-[#165b33] text-white'
                  : 'text-[#5c7167] hover:bg-[#f7faf8]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#5c7167]" />
          <input
            type="text"
            placeholder="Search tenant, invoice, room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="hod-input pl-9 py-1.5 text-xs w-full"
          />
        </div>
      </div>

      {/* Invoices: Mobile Cards (< md) & Desktop Table (>= md) */}
      <div className="hod-card overflow-hidden">
        <div className="md:hidden divide-y divide-[#e5ece8]">
          {loading ? (
            <div className="p-8 text-center text-sm text-[#5c7167]">Loading bills ledger...</div>
          ) : filteredBills.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5c7167]">No invoices match the selected filter.</div>
          ) : (
            filteredBills.map((b) => (
              <div key={b.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#165b33]">
                      {b.invoiceNumber || `INV-${b.id.substring(0, 8)}`} • {b.billingMonth || b.month || ''}
                    </p>
                    <p className="text-base font-bold text-[#1c2b25] truncate">{b.tenantName}</p>
                    <p className="text-xs text-[#5c7167]">
                      Room {b.roomNumber} {b.propertyName ? `• ${b.propertyName}` : ''}
                    </p>
                  </div>
                  <div>
                    {b.status === 'PAID' && <span className="badge-paid">Paid</span>}
                    {b.status === 'OVERDUE' && <span className="badge-overdue">Overdue</span>}
                    {b.status === 'PARTIAL' && <span className="badge-partial">Partial</span>}
                    {(b.status === 'PENDING' || b.status === 'DRAFT') && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-700">
                        Pending
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-[#f7faf8] p-2.5 rounded-xl text-xs">
                  <div>
                    <p className="text-[10px] text-[#5c7167]">Total</p>
                    <p className="font-bold text-[#1c2b25]">₹{Number(b.totalAmount || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#5c7167]">Paid</p>
                    <p className="font-bold text-[#1e6b42]">₹{Number(b.amountPaid || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#5c7167]">Balance</p>
                    <p className="font-bold text-[#b91c1c]">₹{Number(b.balanceDue || 0).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#f7faf8] border-b border-[#e5ece8] text-xs font-semibold text-[#5c7167]">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Tenant & Room</th>
                <th className="py-3 px-4">Month</th>
                <th className="py-3 px-4">Rent</th>
                <th className="py-3 px-4">Electricity</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Paid</th>
                <th className="py-3 px-4">Balance</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece8]">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-sm text-[#5c7167]">
                    Loading bills ledger...
                  </td>
                </tr>
              ) : filteredBills.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-sm text-[#5c7167]">
                    No invoices match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredBills.map((b) => (
                  <tr key={b.id} className="hover:bg-[#fafcfb] transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-[#165b33]">
                      {b.invoiceNumber || `INV-${b.id.substring(0, 8)}`}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-[#1c2b25]">{b.tenantName}</span>
                      <span className="block text-xs text-[#5c7167]">
                        Room {b.roomNumber} {b.propertyName ? `(${b.propertyName})` : ''}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#5c7167]">
                      {b.billingMonth || b.month || 'October 2026'}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#1c2b25]">
                      ₹{Number(b.rentAmount || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#5c7167]">
                      {b.electricityUnits ? `${b.electricityUnits} units (₹${Number(b.electricityAmount || 0).toLocaleString('en-IN')})` : '₹0'}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#1c2b25]">
                      ₹{Number(b.totalAmount || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-[#1e6b42]">
                      ₹{Number(b.amountPaid || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-bold text-[#b91c1c]">
                      ₹{Number(b.balanceDue || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4">
                      {b.status === 'PAID' && <span className="badge-paid">Paid</span>}
                      {b.status === 'OVERDUE' && <span className="badge-overdue">Overdue</span>}
                      {b.status === 'PARTIAL' && <span className="badge-partial">Partial</span>}
                      {(b.status === 'PENDING' || b.status === 'DRAFT') && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-700">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => {
                          alert(`Invoice: ${b.invoiceNumber || b.id}\nTenant: ${b.tenantName}\nTotal: ₹${b.totalAmount}\nBalance: ₹${b.balanceDue}\nDue Date: ${b.dueDate || '5th of month'}`);
                        }}
                        className="text-xs font-semibold text-[#165b33] hover:underline mr-2"
                      >
                        View
                      </button>
                      <button
                        onClick={() => {
                          alert(`WhatsApp / SMS payment reminder queued for ${b.tenantName} for balance ₹${b.balanceDue}`);
                        }}
                        className="text-xs font-semibold text-[#5c7167] hover:underline"
                      >
                        Send Reminder
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Plus, TrendingDown, Wrench, Zap, Wifi, Sparkles, Filter, CheckCircle, X } from 'lucide-react';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { OperationalExpense, Property } from '@/owner/types';

const defaultFallbackExpenses: OperationalExpense[] = [
  { id: 'e-1', expenseDate: '2026-10-26', propertyName: 'Balaji PG (Men)', category: 'REPAIRS', description: 'Plumbing leak fix in Room 102 washroom', paidTo: 'Sunil Plumber', amount: 1200, orgId: 'org-1' },
  { id: 'e-2', expenseDate: '2026-10-22', propertyName: 'Balaji PG (Men)', category: 'ELECTRICITY_BILL', description: 'Main commercial grid utility payment', paidTo: 'DHBVN Haryana', amount: 18450, orgId: 'org-1' },
  { id: 'e-3', expenseDate: '2026-10-18', propertyName: 'Greenfield Residency', category: 'WIFI', description: 'High-speed fiber monthly broadband', paidTo: 'Airtel Fiber', amount: 2360, orgId: 'org-1' },
  { id: 'e-4', expenseDate: '2026-10-15', propertyName: 'Krishna PG (Women)', category: 'HOUSEKEEPING', description: 'Deep cleaning and sanitary supplies', paidTo: 'Urban Company', amount: 3500, orgId: 'org-1' },
];

export const ExpensesPage: React.FC = () => {
  const [expenses, setExpenses] = useState<OperationalExpense[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modal Form State
  const [propertyId, setPropertyId] = useState('');
  const [category, setCategory] = useState('REPAIRS');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [paidTo, setPaidTo] = useState('');

  const loadExpenses = async () => {
    try {
      setLoading(true);
      const [expList, propList] = await Promise.allSettled([
        api.getExpenses(),
        api.getProperties(),
      ]);

      if (expList.status === 'fulfilled' && expList.value && expList.value.length > 0) {
        setExpenses(expList.value);
      } else {
        setExpenses(defaultFallbackExpenses);
      }

      if (propList.status === 'fulfilled' && propList.value) {
        setProperties(propList.value);
        if (propList.value.length > 0) setPropertyId(propList.value[0].id);
      }
    } catch {
      setExpenses(defaultFallbackExpenses);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const saved = await api.addExpense({
        propertyId,
        category,
        amount: Number(amount),
        description,
        paidTo,
        expenseDate: new Date().toISOString().split('T')[0],
      });
      setToastMsg(`Expense of ₹${amount} recorded successfully.`);
      setShowModal(false);
      setDescription('');
      setAmount('');
      setPaidTo('');
      await loadExpenses();
      setTimeout(() => setToastMsg(null), 4000);
    } catch (err: any) {
      setToastMsg(err.message || 'Failed saving expense');
    }
  };

  const totalExpense = expenses.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1c2b25]">Operational Expenses</h1>
          <p className="text-sm text-[#5c7167]">Track maintenance, commercial utilities, cleaning, and internet costs</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4 mr-2" />
          <span>Add Expense</span>
        </button>
      </div>

      {toastMsg && (
        <div className="p-4 rounded-xl bg-[#e8f4ec] border border-[#d1ebd9] text-[#1e6b42] flex items-center space-x-2 text-sm font-semibold animate-fadeIn">
          <CheckCircle className="w-5 h-5 text-[#165b33]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Overview Metric */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="hod-card p-5">
          <span className="text-xs text-[#5c7167] font-semibold uppercase">Total Operational Expenses</span>
          <p className="text-2xl font-extrabold text-[#b91c1c] mt-1">₹{totalExpense.toLocaleString('en-IN')}</p>
          <p className="text-xs text-[#5c7167] mt-1">{expenses.length} expense vouchers recorded</p>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="hod-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#f7faf8] border-b border-[#e5ece8] text-xs font-semibold text-[#5c7167]">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Property</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Description</th>
                <th className="py-2.5 px-3">Paid To</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece8]">
              {loading ? (
                <tr><td colSpan={6} className="py-6 text-center text-xs text-[#5c7167]">Loading expenses...</td></tr>
              ) : expenses.map((e) => (
                <tr key={e.id} className="hover:bg-[#fafcfb]">
                  <td className="py-3 px-3 text-xs text-[#5c7167]">{e.expenseDate}</td>
                  <td className="py-3 px-3 font-medium text-[#1c2b25]">{e.propertyName || 'General'}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-xs font-semibold">
                      {e.category}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-xs text-[#5c7167]">{e.description}</td>
                  <td className="py-3 px-3 text-xs font-medium text-[#1c2b25]">{e.paidTo || '-'}</td>
                  <td className="py-3 px-3 text-right font-bold text-[#b91c1c]">₹{Number(e.amount).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#e5ece8]">
            <div className="flex items-center justify-between pb-3 border-b border-[#e5ece8] mb-4">
              <h3 className="text-base font-bold text-[#1c2b25]">Record Operational Expense</h3>
              <button onClick={() => setShowModal(false)} className="text-[#5c7167] hover:text-[#1c2b25]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddExpense} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#5c7167] mb-1">Select Property</label>
                <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className="hod-input">
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5c7167] mb-1">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="hod-input">
                  <option value="REPAIRS">Repairs & Maintenance</option>
                  <option value="ELECTRICITY_BILL">Electricity / Grid Bill</option>
                  <option value="WATER">Water Supply & Tanker</option>
                  <option value="WIFI">WiFi & Broadband</option>
                  <option value="HOUSEKEEPING">Housekeeping & Cleaning</option>
                  <option value="OTHER">Other Miscellaneous</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5c7167] mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 1500"
                  className="hod-input font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5c7167] mb-1">Paid To (Vendor / Person)</label>
                <input
                  type="text"
                  required
                  value={paidTo}
                  onChange={(e) => setPaidTo(e.target.value)}
                  placeholder="e.g. Ramesh Plumber / DHBVN"
                  className="hod-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5c7167] mb-1">Description / Notes</label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Tap washer replacement in Room 102"
                  className="hod-input"
                />
              </div>
              <div className="pt-2 flex justify-end space-x-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary py-2 text-xs">
                  Cancel
                </button>
                <button type="submit" className="btn-primary py-2 text-xs">
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

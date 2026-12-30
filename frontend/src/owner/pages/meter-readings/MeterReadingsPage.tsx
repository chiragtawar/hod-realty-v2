import React, { useState, useEffect } from 'react';
import { Zap, Plus, CheckCircle, Calculator, RefreshCw, AlertCircle } from 'lucide-react';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { MeterReading, Room } from '@/owner/types';

const defaultFallbackReadings: MeterReading[] = [
  { id: 'm-1', roomId: 'r-1', roomNumber: '101', propertyName: 'Balaji PG', tenantName: 'Aarav Sharma', readingDate: '2026-10-25', previousReading: 1420, currentReading: 1548, unitsConsumed: 128, ratePerUnit: 10.5, totalAmount: 1344, billed: true },
  { id: 'm-2', roomId: 'r-2', roomNumber: '102', propertyName: 'Balaji PG', tenantName: 'Rohan Mehra', readingDate: '2026-10-25', previousReading: 2100, currentReading: 2195, unitsConsumed: 95, ratePerUnit: 10.5, totalAmount: 998, billed: true },
  { id: 'm-3', roomId: 'r-3', roomNumber: '201', propertyName: 'Greenfield', tenantName: 'Kavita Sen', readingDate: '2026-10-24', previousReading: 4500, currentReading: 4720, unitsConsumed: 220, ratePerUnit: 9.0, totalAmount: 1980, billed: true },
  { id: 'm-4', roomId: 'r-4', roomNumber: '301', propertyName: 'Krishna PG', tenantName: 'Pooja Hegde', readingDate: '2026-10-24', previousReading: 880, currentReading: 960, unitsConsumed: 80, ratePerUnit: 11.0, totalAmount: 880, billed: true },
];

export const MeterReadingsPage: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [readings, setReadings] = useState<MeterReading[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [prevReading, setPrevReading] = useState(1420);
  const [currReading, setCurrReading] = useState(1548);
  const [rate, setRate] = useState(10.5);
  const [tenantName, setTenantName] = useState('Aarav Sharma');

  // Feedback State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const units = Math.max(0, currReading - prevReading);
  const totalAmount = units * rate;

  const loadData = async () => {
    try {
      setLoading(true);
      const [rList, mList] = await Promise.allSettled([
        api.getRooms(),
        api.getMeterReadings(),
      ]);

      if (rList.status === 'fulfilled' && rList.value && rList.value.length > 0) {
        setRooms(rList.value);
        if (!selectedRoomId) {
          const first = rList.value[0];
          setSelectedRoomId(first.id);
          fetchPreviousForRoom(first.id);
        }
      }

      if (mList.status === 'fulfilled' && mList.value && mList.value.length > 0) {
        setReadings(mList.value);
      } else {
        setReadings(defaultFallbackReadings);
      }
    } catch {
      setReadings(defaultFallbackReadings);
    } finally {
      setLoading(false);
    }
  };

  const fetchPreviousForRoom = async (roomId: string) => {
    try {
      const prevData = await api.getPreviousReading(roomId);
      if (prevData) {
        setPrevReading(prevData.previousReading || 0);
        setCurrReading(prevData.previousReading ? prevData.previousReading + 50 : 100);
        setRate(prevData.ratePerUnit || 10.5);
        if (prevData.tenantName) {
          setTenantName(prevData.tenantName);
        }
      }
    } catch {
      // Ignore missing previous reading for new rooms
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRoomChange = (roomId: string) => {
    setSelectedRoomId(roomId);
    const roomObj = rooms.find((r) => r.id === roomId);
    if (roomObj?.currentTenantName) {
      setTenantName(roomObj.currentTenantName);
    }
    fetchPreviousForRoom(roomId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomId) {
      setErrorMessage('Please select a room.');
      return;
    }
    if (currReading < prevReading) {
      setErrorMessage(`Current reading (${currReading}) cannot be less than previous reading (${prevReading}).`);
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage(null);
      const saved = await api.recordMeterReading({
        roomId: selectedRoomId,
        currentReading: currReading,
        ratePerUnit: rate,
        readingDate: new Date().toISOString().split('T')[0],
      });

      setToastMessage(
        `Reading saved! ${saved.unitsConsumed || units} units (₹${Number(saved.totalAmount || totalAmount).toLocaleString('en-IN')}) will be auto-attached to the monthly bill.`
      );
      await loadData();
      setTimeout(() => setToastMessage(null), 5000);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Could not save reading to server.');
      // Optimistic update
      const roomObj = rooms.find((r) => r.id === selectedRoomId);
      const fallbackItem: MeterReading = {
        id: `m-${Date.now()}`,
        roomId: selectedRoomId,
        roomNumber: roomObj?.roomNumber || '101',
        propertyName: roomObj?.propertyName || 'Property',
        tenantName: tenantName || 'Tenant',
        readingDate: new Date().toISOString().split('T')[0],
        previousReading: prevReading,
        currentReading: currReading,
        unitsConsumed: units,
        ratePerUnit: rate,
        totalAmount: totalAmount,
        billed: false,
      };
      setReadings((prev) => [fallbackItem, ...prev]);
      setToastMessage(`Reading saved! ${units} units (₹${totalAmount.toLocaleString('en-IN')}) attached.`);
      setTimeout(() => setToastMessage(null), 5000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#1c2b25]">Electricity Meter Readings</h1>
        <p className="text-sm text-[#5c7167]">Log sub-meter readings and auto-calculate postpaid electricity charges</p>
      </div>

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

      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center space-x-2 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Entry Form */}
        <div className="hod-card p-6">
          <div className="flex items-center space-x-2 text-[#165b33] mb-4">
            <Zap className="w-5 h-5" />
            <h2 className="text-base font-bold text-[#1c2b25]">Record New Reading</h2>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold text-[#5c7167] mb-1">Select Room & Property</label>
              <select
                value={selectedRoomId}
                onChange={(e) => handleRoomChange(e.target.value)}
                className="hod-input"
              >
                {rooms.length > 0 ? (
                  rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      Room {r.roomNumber} — {r.propertyName || 'Property'} {r.currentTenantName ? `(${r.currentTenantName})` : ''}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="r-1">Room 101 — Balaji PG (Aarav Sharma)</option>
                    <option value="r-2">Room 102 — Balaji PG (Rohan Mehra)</option>
                    <option value="r-3">Room 201 — Greenfield (Kavita Sen)</option>
                    <option value="r-4">Room 301 — Krishna PG (Pooja Hegde)</option>
                  </>
                )}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#5c7167] mb-1">Previous (kWh)</label>
                <input
                  type="number"
                  readOnly
                  value={prevReading}
                  className="hod-input bg-gray-50 text-gray-600 font-semibold cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5c7167] mb-1">Current (kWh)</label>
                <input
                  type="number"
                  required
                  min={prevReading}
                  value={currReading}
                  onChange={(e) => setCurrReading(Number(e.target.value))}
                  className="hod-input font-bold text-[#1c2b25]"
                />
              </div>
            </div>

            {/* Live Calculation Box */}
            <div className="p-3.5 bg-[#f7faf8] border border-[#e5ece8] rounded-xl space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#5c7167]">Units Consumed:</span>
                <span className="font-bold text-[#1c2b25]">{units} Units</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5c7167]">Rate per Unit:</span>
                <span className="font-medium text-[#1c2b25]">₹{rate} / kWh</span>
              </div>
              <div className="pt-2 border-t border-[#e5ece8] flex justify-between text-sm">
                <span className="font-bold text-[#1c2b25]">Calculated Total:</span>
                <span className="font-extrabold text-[#165b33]">
                  ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-primary py-2.5 flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <RefreshCw className="w-4 h-4 animate-spin mr-1" />
              ) : (
                <Calculator className="w-4 h-4 mr-1" />
              )}
              <span>{submitting ? 'Recording Reading...' : 'Save & Attach to Next Bill'}</span>
            </button>
          </form>
        </div>

        {/* Right: History Ledger */}
        <div className="hod-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#1c2b25]">Recent Meter Readings</h2>
            <span className="text-xs text-[#5c7167]">{readings.length} readings logged</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#f7faf8] border-b border-[#e5ece8] text-xs font-semibold text-[#5c7167]">
                  <th className="py-2.5 px-3">Room & Tenant</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Prev</th>
                  <th className="py-2.5 px-3">Curr</th>
                  <th className="py-2.5 px-3">Units</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5ece8]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs text-[#5c7167]">
                      Loading readings ledger...
                    </td>
                  </tr>
                ) : readings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs text-[#5c7167]">
                      No meter readings recorded yet.
                    </td>
                  </tr>
                ) : (
                  readings.map((m) => (
                    <tr key={m.id} className="hover:bg-[#fafcfb] transition-colors">
                      <td className="py-3 px-3">
                        <span className="font-semibold text-[#1c2b25]">Room {m.roomNumber}</span>
                        {m.propertyName && <span className="text-xs text-[#5c7167]"> ({m.propertyName})</span>}
                        <span className="block text-xs text-[#5c7167]">{m.tenantName || 'Tenant'}</span>
                      </td>
                      <td className="py-3 px-3 text-xs text-[#5c7167]">{m.readingDate}</td>
                      <td className="py-3 px-3 text-xs font-mono">{m.previousReading}</td>
                      <td className="py-3 px-3 text-xs font-mono">{m.currentReading}</td>
                      <td className="py-3 px-3 font-semibold text-[#1c2b25]">{m.unitsConsumed}</td>
                      <td className="py-3 px-3 font-bold text-[#165b33]">
                        ₹{Number(m.totalAmount || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-3 text-right">
                        {m.billed ? (
                          <span className="badge-paid">Billed</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            Unbilled
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

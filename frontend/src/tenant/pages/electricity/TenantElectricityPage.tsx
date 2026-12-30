import React, { useState, useEffect } from 'react';
import { Zap } from 'lucide-react';
import { tenantApi } from '@/tenant/api/tenantApi';
import { TenantMeterReading, TenantSummary } from '@/tenant/types';

export const TenantElectricityPage: React.FC = () => {
  const [readings, setReadings] = useState<TenantMeterReading[]>([]);
  const [summary, setSummary] = useState<TenantSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [rRes, sRes] = await Promise.all([
          tenantApi.getElectricity(),
          tenantApi.getHomeSummary().catch(() => null),
        ]);
        setReadings(rRes || []);
        setSummary(sRes);
      } catch {
        setReadings([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1c2b25]">Electricity &amp; Meter Logs</h1>
        <p className="text-sm text-[#5c7167]">Track your room sub-meter readings and unit consumption</p>
      </div>

      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="hod-card p-4">
            <p className="text-[11px] font-semibold text-[#5c7167] uppercase">Active Meter</p>
            <p className="text-base font-bold text-[#1c2b25] mt-1">{summary.activeMeterNumber || 'Room Meter'}</p>
          </div>
          <div className="hod-card p-4">
            <p className="text-[11px] font-semibold text-[#5c7167] uppercase">Current Reading</p>
            <p className="text-base font-bold text-[#1c2b25] mt-1">{summary.currentMeterReading ?? 0} kWh</p>
          </div>
          <div className="hod-card p-4">
            <p className="text-[11px] font-semibold text-[#5c7167] uppercase">Paid-Through</p>
            <p className="text-base font-bold text-hod-primary mt-1">{summary.paidThroughReading ?? 0} kWh</p>
          </div>
          <div className="hod-card p-4">
            <p className="text-[11px] font-semibold text-[#5c7167] uppercase">Tariff Rate</p>
            <p className="text-base font-bold text-[#1c2b25] mt-1">₹{summary.electricityUnitPrice ?? 10.5}/kWh</p>
          </div>
        </div>
      )}

      <div className="hod-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#5c7167]">Loading electricity readings...</div>
        ) : readings.length === 0 ? (
          <div className="p-10 text-center">
            <Zap className="w-10 h-10 text-[#5c7167]/50 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-[#1c2b25]">No meter readings recorded yet</h3>
            <p className="text-xs text-[#5c7167] mt-1">Your occupancy electricity logs will appear here.</p>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-[#e5ece8]">
              {readings.map((mr) => (
                <div key={mr.id} className="p-4 space-y-2 text-xs">
                  <div className="flex justify-between font-bold text-[#1c2b25]">
                    <span>{mr.readingDate}</span>
                    <span className="text-hod-primary">₹{mr.totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-[#5c7167]">
                    <span>{mr.previousReading} → {mr.currentReading} kWh</span>
                    <span><strong>{mr.unitsConsumed} units</strong> @ ₹{mr.ratePerUnit}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#f7faf8] text-[#5c7167] text-xs uppercase border-b border-[#e5ece8]">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Previous</th>
                    <th className="px-4 py-3 text-right">Current</th>
                    <th className="px-4 py-3 text-right">Consumed</th>
                    <th className="px-4 py-3 text-right">Rate</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5ece8]">
                  {readings.map((mr) => (
                    <tr key={mr.id}>
                      <td className="px-4 py-3 font-medium text-[#1c2b25]">{mr.readingDate}</td>
                      <td className="px-4 py-3 text-right text-[#5c7167]">{mr.previousReading}</td>
                      <td className="px-4 py-3 text-right font-semibold text-[#1c2b25]">{mr.currentReading}</td>
                      <td className="px-4 py-3 text-right font-semibold text-hod-primary">{mr.unitsConsumed} kWh</td>
                      <td className="px-4 py-3 text-right text-[#5c7167]">₹{mr.ratePerUnit}</td>
                      <td className="px-4 py-3 text-right font-bold text-[#1c2b25]">
                        ₹{mr.totalAmount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

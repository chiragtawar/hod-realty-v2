import React, { useState, useEffect } from 'react';
import {
  X,
  BedDouble,
  Users,
  Zap,
  History,
  Settings,
  AlertCircle,
  CheckCircle2,
  Plus,
  Trash2,
  ChevronDown,
  RefreshCw,
  Calendar,
} from 'lucide-react';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { DetailedRoomResponse } from '@/owner/types';
import { PaymentCalendarModal } from '@/owner/components/PaymentCalendarModal';

interface RoomDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomId: string;
  onUpdated?: () => void;
}

type TabKey = 'overview' | 'config' | 'occupancy' | 'electricity';

export const RoomDetailModal: React.FC<RoomDetailModalProps> = ({
  isOpen,
  onClose,
  roomId,
  onUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [details, setDetails] = useState<DetailedRoomResponse | null>(null);

  // Configuration form state
  const [roomNumber, setRoomNumber] = useState('');
  const [baseRent, setBaseRent] = useState(5000);
  const [memberRents, setMemberRents] = useState<Array<{ members: number; rent: number }>>([]);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configMsg, setConfigMsg] = useState('');

  // Meter reading form state
  const [newMeterReading, setNewMeterReading] = useState<string>('');
  const [readingDate, setReadingDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [meterCorrection, setMeterCorrection] = useState(false);
  const [savingMeter, setSavingMeter] = useState(false);
  const [meterError, setMeterError] = useState('');
  const [meterSuccess, setMeterSuccess] = useState('');

  // Overview lifetime collection breakup toggle
  const [showCollectionBreakup, setShowCollectionBreakup] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  // Meter replacement & filter state
  const [meterFilter, setMeterFilter] = useState<string>('ALL');
  const [showReplaceMeter, setShowReplaceMeter] = useState(false);
  const [finalReading, setFinalReading] = useState<string>('');
  const [replacementDate, setReplacementDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [replacementReason, setReplacementReason] = useState('');
  const [newMeterNumber, setNewMeterNumber] = useState('');
  const [initialReading, setInitialReading] = useState<string>('0');
  const [installationDate, setInstallationDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [replacingMeter, setReplacingMeter] = useState(false);

  useEffect(() => {
    if (isOpen && roomId) {
      loadDetails();
    }
  }, [isOpen, roomId]);

  const loadDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getDetailedRoom(roomId);
      setDetails(res);
      setRoomNumber(res.room.roomNumber);
      setBaseRent(res.room.monthlyRent);

      const cfgMap = res.room.memberRentConfig || {};
      const entries = Object.entries(cfgMap)
        .map(([k, v]) => ({ members: Number(k), rent: Number(v) }))
        .sort((a, b) => a.members - b.members);
      setMemberRents(entries.length > 0 ? entries : [{ members: 1, rent: res.room.monthlyRent }]);
    } catch (err: any) {
      setError(err.message || 'Failed to load room details');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!details) return;
    setSavingConfig(true);
    setConfigMsg('');
    setError('');
    try {
      const configMap: Record<number, number> = {};
      memberRents.forEach((item) => {
        if (item.members > 0 && item.rent > 0) {
          configMap[item.members] = item.rent;
        }
      });

      await api.updateRoom(details.room.id, {
        propertyId: details.room.propertyId,
        roomNumber,
        roomType: details.room.roomType,
        floor: details.room.floor,
        monthlyRent: baseRent,
        memberRentConfig: configMap,
      });

      setConfigMsg('Room configuration saved. Historical bills and existing agreements remain unchanged.');
      await loadDetails();
      if (onUpdated) onUpdated();
    } catch (err: any) {
      setError(err.message || 'Failed to save configuration');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleRecordMeterReading = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!details) return;
    setMeterError('');
    setMeterSuccess('');

    const val = Number(newMeterReading);
    if (Number.isNaN(val) || val < 0) {
      setMeterError('Please enter a valid meter reading.');
      return;
    }

    const latest = details.room.latestMeterReading ?? 0;
    if (val < latest && !meterCorrection) {
      setMeterError(
        `New reading (${val}) cannot be lower than previous reading (${latest}) unless Meter Correction / Replacement is checked.`
      );
      return;
    }

    setSavingMeter(true);
    try {
      await api.recordMeterReading({
        roomId: details.room.id,
        currentReading: val,
        readingDate,
        ratePerUnit: details.property?.electricityRatePerUnit,
        meterCorrection,
      });
      setMeterSuccess('Meter reading recorded and added to room history.');
      setNewMeterReading('');
      setMeterCorrection(false);
      await loadDetails();
      if (onUpdated) onUpdated();
    } catch (err: any) {
      setMeterError(err.message || 'Failed to record meter reading');
    } finally {
      setSavingMeter(false);
    }
  };

  if (!isOpen) return null;

  const room = details?.room;
  const property = details?.property;
  const meterReadings = details?.meterReadings || [];
  const occupancyHistory = details?.occupancyHistory || [];
  const meters = details?.meters || [];
  const activeMeter = details?.activeMeter || meters.find((m) => m.status === 'ACTIVE');

  const filteredMeterReadings = meterReadings.filter((mr) => {
    if (meterFilter === 'ALL') return true;
    if (meterFilter === 'CURRENT') return activeMeter ? mr.meterId === activeMeter.id : true;
    return mr.meterId === meterFilter;
  });

  const handleReplaceMeter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!room) return;
    setMeterError('');
    setMeterSuccess('');

    const finVal = finalReading === '' ? (activeMeter?.currentReading ?? room.latestMeterReading ?? 0) : Number(finalReading);
    const initVal = initialReading === '' ? 0 : Number(initialReading);
    if (!newMeterNumber.trim()) {
      setMeterError('New meter number is required.');
      return;
    }

    setReplacingMeter(true);
    try {
      await api.replaceRoomMeter(room.id, {
        finalReading: finVal,
        replacementDate,
        replacementReason,
        newMeterNumber: newMeterNumber.trim(),
        initialReading: initVal,
        installationDate,
      });
      setMeterSuccess(`Meter replaced with ${newMeterNumber.trim()}. All previous readings and dues preserved.`);
      setShowReplaceMeter(false);
      setNewMeterNumber('');
      setReplacementReason('');
      setFinalReading('');
      setInitialReading('0');
      await loadDetails();
      if (onUpdated) onUpdated();
    } catch (err: any) {
      setMeterError(err.message || 'Failed to replace meter');
    } finally {
      setReplacingMeter(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full p-5 sm:p-6 shadow-2xl border border-[#e5ece8] relative my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#e5ece8]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#165b33]/10 text-[#165b33] flex items-center justify-center">
              <BedDouble className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#1c2b25]">
                {room ? `Room ${room.roomNumber}` : 'Room Details'}
              </h2>
              <p className="text-xs text-[#5c7167]">
                {property?.name || room?.propertyName || ''} • {room?.floor || 'Ground Floor'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#5c7167] hover:text-[#1c2b25] p-1.5 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 py-3 border-b border-[#e5ece8]">
          {(
            [
              { id: 'overview', label: 'Overview', icon: BedDouble },
              { id: 'config', label: 'Room Configuration', icon: Settings },
              { id: 'occupancy', label: `Occupancy History (${occupancyHistory.length})`, icon: Users },
              { id: 'electricity', label: `Electricity Readings (${meterReadings.length})`, icon: Zap },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#165b33] text-white'
                    : 'bg-[#f7faf8] text-[#5c7167] hover:text-[#1c2b25]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto pt-4 space-y-4">
          {loading ? (
            <div className="py-12 text-center text-sm text-[#5c7167]">Loading room details...</div>
          ) : error && !details ? (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center">
              <AlertCircle className="w-4 h-4 mr-2" />
              {error}
            </div>
          ) : (
            <>
              {/* A. Overview */}
              {activeTab === 'overview' && room && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-[#f7faf8] border border-[#e5ece8]">
                    <p className="text-[11px] font-semibold text-[#5c7167] uppercase">Room Number</p>
                    <p className="text-lg font-bold text-[#1c2b25] mt-1">{room.roomNumber}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#f7faf8] border border-[#e5ece8]">
                    <p className="text-[11px] font-semibold text-[#5c7167] uppercase">Property & Floor</p>
                    <p className="text-sm font-bold text-[#1c2b25] mt-1">
                      {property?.name || room.propertyName}
                    </p>
                    <p className="text-xs text-[#5c7167]">{room.floor || 'Ground Floor'}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#f7faf8] border border-[#e5ece8]">
                    <p className="text-[11px] font-semibold text-[#5c7167] uppercase">Occupancy Status</p>
                    <p
                      className={`text-sm font-bold mt-1 ${
                        room.occupied ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {room.occupied ? 'Occupied' : 'Vacant'}
                    </p>
                    <p className="text-xs text-[#5c7167] mt-0.5">
                      {room.occupied ? room.currentTenantName || 'Active Tenant' : 'No current tenant'}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#f7faf8] border border-[#e5ece8]">
                    <p className="text-[11px] font-semibold text-[#5c7167] uppercase">Base Room Rent</p>
                    <p className="text-lg font-bold text-[#1c2b25] mt-1">
                      ₹{room.monthlyRent.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#f7faf8] border border-[#e5ece8]">
                    <p className="text-[11px] font-semibold text-[#5c7167] uppercase">Applicable Rent</p>
                    <p className="text-lg font-bold text-[#165b33] mt-1">
                      ₹{(room.applicableRent ?? room.monthlyRent).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#f7faf8] border border-[#e5ece8]">
                    <p className="text-[11px] font-semibold text-[#5c7167] uppercase">
                      Current Electricity Reading
                    </p>
                    <p className="text-lg font-bold text-[#1c2b25] mt-1">
                      {room.latestMeterReading !== undefined && room.latestMeterReading !== null
                        ? `${room.latestMeterReading} kWh`
                        : 'Not recorded'}
                    </p>
                  </div>

                  {/* Lifetime Total Collection Card with Expandable Breakup */}
                  <div className="sm:col-span-2 lg:col-span-3 p-4 rounded-xl bg-[#eef5f1] border border-[#d2e2d8] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setShowCollectionBreakup((p) => !p)}
                        className="flex-1 flex items-center justify-between text-left"
                      >
                        <div>
                          <p className="text-[11px] font-semibold text-[#165b33] uppercase">
                            Total Collected Till Date (Lifetime)
                          </p>
                          <p className="text-2xl font-extrabold text-[#1c2b25] mt-0.5">
                            ₹{(details?.totalCollectedTillDate ?? 0).toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#165b33]">
                          <span>{showCollectionBreakup ? 'Hide Breakup' : 'View Breakup'}</span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${showCollectionBreakup ? 'rotate-180' : ''}`}
                          />
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowCalendar(true)}
                        className="btn-secondary text-xs py-2 px-3 min-h-[38px] gap-1.5"
                      >
                        <Calendar className="w-4 h-4 text-[var(--primary)]" />
                        <span>Payment Calendar</span>
                      </button>
                    </div>

                    {showCollectionBreakup && details?.lifetimeCollectionBreakup && (
                      <div className="mt-3 pt-3 border-t border-[#d2e2d8] grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                        {(['RENT', 'CLEANING', 'WATER', 'ELECTRICITY', 'OTHER'] as const).map((key) => (
                          <div key={key} className="bg-white p-2.5 rounded-lg border border-[#e5ece8]">
                            <p className="text-[10px] text-[#5c7167] uppercase">
                              {key === 'CLEANING' ? 'Sweeper' : key.charAt(0) + key.slice(1).toLowerCase()}
                            </p>
                            <p className="font-bold text-[#1c2b25] mt-0.5">
                              ₹{(details.lifetimeCollectionBreakup?.[key] ?? 0).toLocaleString('en-IN')}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* B. Room Configuration */}
              {activeTab === 'config' && room && (
                <form onSubmit={handleSaveConfig} className="space-y-5">
                  {configMsg && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center">
                      <CheckCircle2 className="w-4 h-4 mr-2 flex-shrink-0" />
                      {configMsg}
                    </div>
                  )}
                  {error && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#1c2b25] mb-1">Room Number</label>
                      <input
                        type="text"
                        required
                        value={roomNumber}
                        onChange={(e) => setRoomNumber(e.target.value)}
                        className="hod-input text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1c2b25] mb-1">
                        Base Room Rent (₹)
                      </label>
                      <input
                        type="number"
                        min="500"
                        required
                        value={baseRent}
                        onChange={(e) => setBaseRent(Number(e.target.value))}
                        className="hod-input text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1c2b25] mb-1">
                        Current Meter Reading
                      </label>
                      <div className="flex items-center justify-between hod-input text-sm bg-gray-50">
                        <span>
                          {room.latestMeterReading !== undefined && room.latestMeterReading !== null
                            ? `${room.latestMeterReading} kWh`
                            : '0 kWh'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab('electricity')}
                          className="text-xs font-semibold text-[#165b33] hover:underline"
                        >
                          Update
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Member-wise Rent Configuration */}
                  <div className="border border-[#e5ece8] rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-[#1c2b25]">
                          Member-wise Monthly Room Rent
                        </h4>
                        <p className="text-xs text-[#5c7167]">
                          Configure total monthly room rent based on number of occupants (falls back to Base Rent if unset).
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setMemberRents((prev) => [
                            ...prev,
                            { members: prev.length + 1, rent: baseRent + prev.length * 1000 },
                          ])
                        }
                        className="text-xs font-semibold text-[#165b33] hover:underline flex items-center"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" />
                        Add Tier
                      </button>
                    </div>

                    <div className="space-y-2">
                      {memberRents.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          <div className="w-36">
                            <input
                              type="number"
                              min="1"
                              value={item.members}
                              onChange={(e) =>
                                setMemberRents((prev) =>
                                  prev.map((row, i) =>
                                    i === idx ? { ...row, members: Number(e.target.value) } : row
                                  )
                                )
                              }
                              className="hod-input text-xs py-1.5"
                              aria-label="Number of Members"
                            />
                          </div>
                          <span className="text-xs text-[#5c7167]">Member(s) →</span>
                          <div className="w-40">
                            <input
                              type="number"
                              min="500"
                              value={item.rent}
                              onChange={(e) =>
                                setMemberRents((prev) =>
                                  prev.map((row, i) =>
                                    i === idx ? { ...row, rent: Number(e.target.value) } : row
                                  )
                                )
                              }
                              className="hod-input text-xs py-1.5"
                              aria-label="Monthly Room Rent"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setMemberRents((prev) => prev.filter((_, i) => i !== idx))}
                            className="p-1.5 text-[#5c7167] hover:text-red-600"
                            title="Remove tier"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button type="submit" disabled={savingConfig} className="btn-primary text-sm">
                      {savingConfig ? 'Saving...' : 'Save Configuration'}
                    </button>
                  </div>
                </form>
              )}

              {/* C. Occupancy History */}
              {activeTab === 'occupancy' && (
                <div className="border border-[#e5ece8] rounded-xl overflow-hidden">
                  {occupancyHistory.length === 0 ? (
                    <div className="p-8 text-center text-xs text-[#5c7167]">
                      No occupancy history recorded for this room yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#f7faf8] text-[#5c7167] uppercase">
                          <tr>
                            <th className="px-4 py-2.5">Tenant Name</th>
                            <th className="px-4 py-2.5">Move-in Date</th>
                            <th className="px-4 py-2.5">Move-out Date</th>
                            <th className="px-4 py-2.5 text-right">Agreed Rent</th>
                            <th className="px-4 py-2.5 text-right">Occupants</th>
                            <th className="px-4 py-2.5">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e5ece8]">
                          {occupancyHistory.map((item, idx) => {
                            const isCurrent =
                              item.status === 'ACTIVE' || item.status === 'NOTICE' || item.moveOutDate === 'Present';
                            return (
                              <tr key={idx}>
                                <td className="px-4 py-3 font-semibold text-[#1c2b25]">{item.tenantName}</td>
                                <td className="px-4 py-3 text-[#5c7167]">{item.moveInDate || '-'}</td>
                                <td className="px-4 py-3 text-[#5c7167]">{item.moveOutDate || '-'}</td>
                                <td className="px-4 py-3 text-right font-semibold text-[#1c2b25]">
                                  ₹{(item.monthlyRent ?? item.agreedRent ?? 0).toLocaleString('en-IN')}
                                </td>
                                <td className="px-4 py-3 text-right text-[#1c2b25]">
                                  {item.occupantsCount ?? 1}
                                </td>
                                <td className="px-4 py-3">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                      isCurrent
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-gray-100 text-gray-700'
                                    }`}
                                  >
                                    {isCurrent ? 'Current' : 'Previous'}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* D. Electricity Reading History & Meter Replacement */}
              {activeTab === 'electricity' && (
                <div className="space-y-4">
                  {/* Current Meter Details Card */}
                  {activeMeter && (
                    <div className="p-4 rounded-xl bg-[#eef5f1] border border-[#d2e2d8] space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#1c2b25]">
                              Active Meter: {activeMeter.meterNumber}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              {activeMeter.status}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#5c7167] mt-0.5">
                            Installed: {activeMeter.installationDate || '-'} • Initial: {activeMeter.initialReading} kWh
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFinalReading(String(activeMeter.currentReading));
                            setShowReplaceMeter((p) => !p);
                          }}
                          className="btn-secondary text-xs py-2 px-3 min-h-[38px] gap-1.5 self-start sm:self-center"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-[#165b33]" />
                          <span>{showReplaceMeter ? 'Cancel Replacement' : 'Replace Meter / New Meter'}</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                        <div className="bg-white p-2.5 rounded-lg border border-[#e5ece8]">
                          <p className="text-[10px] text-[#5c7167]">Current Physical Reading</p>
                          <p className="font-bold text-[#1c2b25]">{activeMeter.currentReading} kWh</p>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#e5ece8]">
                          <p className="text-[10px] text-[#5c7167]">Paid-Through Reading</p>
                          <p className="font-bold text-[#165b33]">{activeMeter.paidThroughReading} kWh</p>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#e5ece8]">
                          <p className="text-[10px] text-[#5c7167]">Tariff Rate</p>
                          <p className="font-bold text-[#1c2b25]">₹{property?.electricityRatePerUnit ?? 10.5}/kWh</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Replace Meter Form */}
                  {showReplaceMeter && activeMeter && (
                    <form
                      onSubmit={handleReplaceMeter}
                      className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3"
                    >
                      <h4 className="text-xs font-bold text-amber-900 uppercase">
                        Replace Electricity Sub-Meter
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">
                            Existing Final Reading (Last: {activeMeter.currentReading})
                          </label>
                          <input
                            type="number"
                            step="0.1"
                            min={activeMeter.currentReading}
                            required
                            value={finalReading}
                            onChange={(e) => setFinalReading(e.target.value)}
                            className="hod-input text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">
                            Replacement Date
                          </label>
                          <input
                            type="date"
                            value={replacementDate}
                            onChange={(e) => setReplacementDate(e.target.value)}
                            className="hod-input text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">
                            Reason
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Faulty / Burnt meter"
                            value={replacementReason}
                            onChange={(e) => setReplacementReason(e.target.value)}
                            className="hod-input text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">
                            New Meter Number *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. MTR-002"
                            value={newMeterNumber}
                            onChange={(e) => setNewMeterNumber(e.target.value)}
                            className="hod-input text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">
                            New Meter Initial Reading
                          </label>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            value={initialReading}
                            onChange={(e) => setInitialReading(e.target.value)}
                            className="hod-input text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">
                            Installation Date
                          </label>
                          <input
                            type="date"
                            value={installationDate}
                            onChange={(e) => setInstallationDate(e.target.value)}
                            className="hod-input text-xs"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowReplaceMeter(false)}
                          className="btn-secondary text-xs py-2 px-3 min-h-[38px]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={replacingMeter}
                          className="btn-primary text-xs py-2 px-4 min-h-[38px]"
                        >
                          {replacingMeter ? 'Replacing...' : 'Confirm Meter Replacement'}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Record New Reading Form */}
                  <form
                    onSubmit={handleRecordMeterReading}
                    className="p-4 rounded-xl bg-[#f7faf8] border border-[#e5ece8] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#1c2b25] uppercase">
                        Record New Meter Reading
                      </h4>
                      <span className="text-xs text-[#5c7167]">
                        Previous: <strong>{activeMeter?.currentReading ?? room?.latestMeterReading ?? 0} kWh</strong> • Rate:{' '}
                        <strong>₹{property?.electricityRatePerUnit ?? 10.5}/kWh</strong>
                      </span>
                    </div>

                    {meterError && (
                      <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                        {meterError}
                      </div>
                    )}
                    {meterSuccess && (
                      <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                        {meterSuccess}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">
                          New Reading (kWh)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={newMeterReading}
                          onChange={(e) => setNewMeterReading(e.target.value)}
                          placeholder={`>= ${activeMeter?.currentReading ?? room?.latestMeterReading ?? 0}`}
                          className="hod-input text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">
                          Reading Date
                        </label>
                        <input
                          type="date"
                          value={readingDate}
                          onChange={(e) => setReadingDate(e.target.value)}
                          className="hod-input text-xs"
                        />
                      </div>
                      <div className="flex items-end">
                        <button type="submit" disabled={savingMeter} className="btn-primary text-xs w-full py-2">
                          {savingMeter ? 'Recording...' : 'Record Reading'}
                        </button>
                      </div>
                    </div>

                    <label className="flex items-center space-x-2 text-xs text-[#5c7167] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={meterCorrection}
                        onChange={(e) => setMeterCorrection(e.target.checked)}
                        className="rounded border-gray-300"
                      />
                      <span>Meter correction (allow reading lower than previous)</span>
                    </label>
                  </form>

                  {/* Meter History Table */}
                  {meters.length > 0 && (
                    <div className="border border-[#e5ece8] rounded-xl overflow-hidden">
                      <div className="px-3 py-2 bg-[#f7faf8] border-b border-[#e5ece8] text-xs font-bold text-[#1c2b25]">
                        Meter History (Click a meter to filter readings)
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#f7faf8] text-[#5c7167] uppercase">
                            <tr>
                              <th className="px-3 py-2">Meter Number</th>
                              <th className="px-3 py-2">Installed</th>
                              <th className="px-3 py-2">Replaced</th>
                              <th className="px-3 py-2 text-right">Initial</th>
                              <th className="px-3 py-2 text-right">Final</th>
                              <th className="px-3 py-2">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#e5ece8]">
                            {meters.map((m) => (
                              <tr
                                key={m.id}
                                onClick={() => setMeterFilter(m.id)}
                                className={`cursor-pointer hover:bg-[#f7faf8] ${
                                  meterFilter === m.id ? 'bg-[#eef5f1]' : ''
                                }`}
                              >
                                <td className="px-3 py-2 font-semibold text-[#165b33]">{m.meterNumber}</td>
                                <td className="px-3 py-2 text-[#5c7167]">{m.installationDate || '-'}</td>
                                <td className="px-3 py-2 text-[#5c7167]">{m.replacementDate || '-'}</td>
                                <td className="px-3 py-2 text-right">{m.initialReading}</td>
                                <td className="px-3 py-2 text-right">{m.finalReading ?? m.currentReading}</td>
                                <td className="px-3 py-2">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                      m.status === 'ACTIVE'
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-gray-100 text-gray-700'
                                    }`}
                                  >
                                    {m.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Meter Reading Filter Pills */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setMeterFilter('ALL')}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                        meterFilter === 'ALL' ? 'bg-[#165b33] text-white' : 'bg-[#f7faf8] text-[#5c7167]'
                      }`}
                    >
                      All Meters
                    </button>
                    <button
                      type="button"
                      onClick={() => setMeterFilter('CURRENT')}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                        meterFilter === 'CURRENT' ? 'bg-[#165b33] text-white' : 'bg-[#f7faf8] text-[#5c7167]'
                      }`}
                    >
                      Current Meter
                    </button>
                    {meters
                      .filter((m) => m.status === 'REPLACED')
                      .map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMeterFilter(m.id)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                            meterFilter === m.id ? 'bg-[#165b33] text-white' : 'bg-[#f7faf8] text-[#5c7167]'
                          }`}
                        >
                          {m.meterNumber} (Old)
                        </button>
                      ))}
                  </div>

                  {/* Reading History Table */}
                  <div className="border border-[#e5ece8] rounded-xl overflow-hidden">
                    {filteredMeterReadings.length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#5c7167]">
                        No electricity meter readings recorded for this selection.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#f7faf8] text-[#5c7167] uppercase">
                            <tr>
                              <th className="px-3 py-2.5">Reading Date</th>
                              <th className="px-3 py-2.5">Meter</th>
                              <th className="px-3 py-2.5 text-right">Previous</th>
                              <th className="px-3 py-2.5 text-right">Current</th>
                              <th className="px-3 py-2.5 text-right">Consumed</th>
                              <th className="px-3 py-2.5 text-right">Unit Price</th>
                              <th className="px-3 py-2.5 text-right">Amount</th>
                              <th className="px-3 py-2.5">Bill</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#e5ece8]">
                            {filteredMeterReadings.map((mr) => (
                              <tr key={mr.id}>
                                <td className="px-3 py-2.5 font-medium text-[#1c2b25]">{mr.readingDate}</td>
                                <td className="px-3 py-2.5 text-[#5c7167]">{mr.meterNumber || '-'}</td>
                                <td className="px-3 py-2.5 text-right text-[#5c7167]">{mr.previousReading}</td>
                                <td className="px-3 py-2.5 text-right font-semibold text-[#1c2b25]">
                                  {mr.currentReading}
                                </td>
                                <td className="px-3 py-2.5 text-right font-semibold text-[#165b33]">
                                  {mr.unitsConsumed} kWh
                                </td>
                                <td className="px-3 py-2.5 text-right text-[#5c7167]">₹{mr.ratePerUnit}</td>
                                <td className="px-3 py-2.5 text-right font-semibold text-[#1c2b25]">
                                  ₹{mr.totalAmount.toLocaleString('en-IN')}
                                </td>
                                <td className="px-3 py-2.5 text-[#5c7167]">
                                  {mr.billId ? mr.billId : mr.billed ? 'Billed' : 'Unbilled'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <PaymentCalendarModal
        isOpen={showCalendar}
        onClose={() => setShowCalendar(false)}
        scope="ROOM"
        targetId={roomId}
        onPaymentRecorded={onUpdated}
      />
    </div>
  );
};

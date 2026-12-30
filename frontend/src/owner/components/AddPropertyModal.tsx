import React, { useState, useMemo, useEffect } from 'react';
import { X, Building2, Layers, Plus, AlertCircle, CheckCircle2, Eye, Edit3, RefreshCw, Palette, Upload, RotateCcw } from 'lucide-react';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { Property, FloorRoomConfig } from '@/owner/types';
import { getPalette } from '@/shared/theme/themes';
import { ThemePresetGrid } from '@/shared/components/ThemePresetGrid';

interface AddPropertyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialProperty?: Property | null;
  mode?: 'create' | 'view' | 'edit';
}

const MAX_FLOORS = 5;

function defaultFloorLabel(floorNum: number): string {
  if (floorNum === 0) return 'Ground Floor';
  if (floorNum === 1) return 'First Floor';
  if (floorNum === 2) return 'Second Floor';
  if (floorNum === 3) return 'Third Floor';
  return `Floor ${floorNum}`;
}

function defaultFloorPrefix(floorNum: number, floorName: string): string {
  if (floorNum === 0 || floorName.toLowerCase().includes('ground')) return 'G';
  return String(floorNum);
}

function generateRoomNumbers(prefix: string, count: number): string[] {
  const list: string[] = [];
  for (let i = 1; i <= Math.max(0, count); i++) {
    list.push(`${prefix}${String(i).padStart(2, '0')}`);
  }
  return list;
}

export const AddPropertyModal: React.FC<AddPropertyModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialProperty = null,
  mode = 'create',
}) => {
  const [currentMode, setCurrentMode] = useState<'create' | 'view' | 'edit'>(mode);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [propertyType, setPropertyType] = useState<'PG' | 'SHOP' | 'FLAT' | 'INDEPENDENT_HOUSE'>('PG');
  const [elecRate, setElecRate] = useState(10.5);
  const [cleaningCharges, setCleaningCharges] = useState(0);
  const [waterCharges, setWaterCharges] = useState(0);
  const [dueDay, setDueDay] = useState(5);
  const [themeKey, setThemeKey] = useState('classic');
  const [logoData, setLogoData] = useState<string>('');
  const [floorsCount, setFloorsCount] = useState(2);
  const [floorConfigs, setFloorConfigs] = useState<FloorRoomConfig[]>([
    {
      floorNumber: 0,
      floorName: 'Ground Floor',
      roomCount: 4,
      prefix: 'G',
      defaultRent: 5000,
      customRoomNumbers: generateRoomNumbers('G', 4),
    },
    {
      floorNumber: 1,
      floorName: 'First Floor',
      roomCount: 6,
      prefix: '1',
      defaultRent: 6000,
      customRoomNumbers: generateRoomNumbers('1', 6),
    },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setCurrentMode(mode);
    setErrorMessage('');
    if (initialProperty) {
      setName(initialProperty.name || '');
      setAddress(initialProperty.address || '');
      setPropertyType(initialProperty.propertyType || 'PG');
      setElecRate(initialProperty.electricityRatePerUnit || 10.5);
      setCleaningCharges(initialProperty.cleaningCharges || 0);
      setWaterCharges(initialProperty.waterCharges || 0);
      setDueDay(initialProperty.defaultRentDueDay || 5);
      setThemeKey(initialProperty.themeKey || 'classic');
      setLogoData(initialProperty.logoData || '');
      const cfgs =
        initialProperty.floorConfigs && initialProperty.floorConfigs.length > 0
          ? initialProperty.floorConfigs.map((fc, idx) => {
              const fNum = fc.floorNumber ?? idx;
              const fName = fc.floorName || defaultFloorLabel(idx);
              const prefix = fc.prefix || defaultFloorPrefix(fNum, fName);
              const count = fc.roomCount || 1;
              return {
                floorNumber: fNum,
                floorName: fName,
                roomCount: count,
                prefix,
                defaultRent: fc.defaultRent || 5000,
                customRoomNumbers: fc.customRoomNumbers && fc.customRoomNumbers.length === count
                  ? fc.customRoomNumbers
                  : generateRoomNumbers(prefix, count),
              };
            })
          : [
              {
                floorNumber: 0,
                floorName: 'Ground Floor',
                roomCount: initialProperty.totalRooms || 1,
                prefix: 'G',
                defaultRent: 5000,
                customRoomNumbers: generateRoomNumbers('G', initialProperty.totalRooms || 1),
              },
            ];
      setFloorConfigs(cfgs);
      setFloorsCount(cfgs.length);
    } else {
      setName('');
      setAddress('');
      setPropertyType('PG');
      setElecRate(10.5);
      setCleaningCharges(0);
      setWaterCharges(0);
      setDueDay(5);
      setThemeKey('classic');
      setLogoData('');
      setFloorsCount(2);
      setFloorConfigs([
        {
          floorNumber: 0,
          floorName: 'Ground Floor',
          roomCount: 4,
          prefix: 'G',
          defaultRent: 5000,
          customRoomNumbers: generateRoomNumbers('G', 4),
        },
        {
          floorNumber: 1,
          floorName: 'First Floor',
          roomCount: 6,
          prefix: '1',
          defaultRent: 6000,
          customRoomNumbers: generateRoomNumbers('1', 6),
        },
      ]);
    }
  }, [initialProperty, mode, isOpen]);

  const maxAllowedFloors =
    currentMode === 'edit' && initialProperty?.floorsCount && initialProperty.floorsCount > MAX_FLOORS
      ? initialProperty.floorsCount
      : MAX_FLOORS;

  const handleFloorsCountChange = (count: number) => {
    const validCount = Math.max(1, Math.min(maxAllowedFloors, count));
    setFloorsCount(validCount);
    const next: FloorRoomConfig[] = [];
    for (let i = 0; i < validCount; i++) {
      if (floorConfigs[i]) {
        next.push(floorConfigs[i]);
      } else {
        const fName = defaultFloorLabel(i);
        const prefix = defaultFloorPrefix(i, fName);
        next.push({
          floorNumber: i,
          floorName: fName,
          roomCount: 4,
          prefix,
          defaultRent: 5000 + i * 1000,
          customRoomNumbers: generateRoomNumbers(prefix, 4),
        });
      }
    }
    setFloorConfigs(next);
  };

  const handleUpdateFloor = (idx: number, updates: Partial<FloorRoomConfig>) => {
    setFloorConfigs((prev) =>
      prev.map((fc, i) => {
        if (i !== idx) return fc;
        const merged = { ...fc, ...updates };
        const prefix = merged.prefix ?? defaultFloorPrefix(merged.floorNumber ?? idx, merged.floorName);
        const targetCount = Math.max(1, merged.roomCount || 1);

        if (updates.roomCount !== undefined && updates.customRoomNumbers === undefined) {
          const existing = [...(fc.customRoomNumbers || [])];
          if (targetCount > existing.length) {
            for (let k = existing.length + 1; k <= targetCount; k++) {
              let candidate = `${prefix}${String(k).padStart(2, '0')}`;
              let seq = k;
              while (existing.includes(candidate)) {
                seq++;
                candidate = `${prefix}${String(seq).padStart(2, '0')}`;
              }
              existing.push(candidate);
            }
          } else if (targetCount < existing.length) {
            existing.length = targetCount;
          }
          merged.customRoomNumbers = existing;
        }
        return merged;
      })
    );
  };

  const handleRegenerateFloor = (idx: number) => {
    setFloorConfigs((prev) =>
      prev.map((fc, i) => {
        if (i !== idx) return fc;
        const prefix = fc.prefix ?? defaultFloorPrefix(fc.floorNumber ?? idx, fc.floorName);
        return {
          ...fc,
          customRoomNumbers: generateRoomNumbers(prefix, fc.roomCount || 1),
        };
      })
    );
  };

  const handleEditRoomNumber = (floorIdx: number, roomIdx: number, value: string) => {
    setFloorConfigs((prev) =>
      prev.map((fc, i) => {
        if (i !== floorIdx) return fc;
        const nums = [...(fc.customRoomNumbers || [])];
        nums[roomIdx] = value;
        return { ...fc, customRoomNumbers: nums };
      })
    );
  };

  const validation = useMemo(() => {
    const allNums: string[] = [];
    const duplicates = new Set<string>();
    let hasEmpty = false;
    let total = 0;

    floorConfigs.forEach((fc) => {
      const nums = fc.customRoomNumbers || [];
      total += fc.roomCount || 0;
      nums.forEach((raw) => {
        const trimmed = raw.trim();
        if (!trimmed) {
          hasEmpty = true;
        } else if (allNums.includes(trimmed)) {
          duplicates.add(trimmed);
        } else {
          allNums.push(trimmed);
        }
      });
    });

    return {
      total,
      hasEmpty,
      duplicates: Array.from(duplicates),
      isValid: !hasEmpty && duplicates.size === 0 && floorConfigs.length <= maxAllowedFloors,
    };
  }, [floorConfigs, maxAllowedFloors]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentMode === 'view') return;
    setErrorMessage('');

    if (floorConfigs.length > maxAllowedFloors) {
      setErrorMessage(`Maximum ${MAX_FLOORS} floors allowed per property (including Ground Floor).`);
      return;
    }
    if (currentMode === 'create') {
      if (validation.hasEmpty) {
        setErrorMessage('Room numbers cannot be empty.');
        return;
      }
      if (validation.duplicates.length > 0) {
        setErrorMessage(`Duplicate room numbers detected: ${validation.duplicates.join(', ')}`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const normalizedConfigs = floorConfigs.map((fc, idx) => {
        const fNum = fc.floorNumber ?? idx;
        return {
          ...fc,
          floorNumber: fNum,
          prefix: fc.prefix ?? defaultFloorPrefix(fNum, fc.floorName),
          startNumber: 1,
          padding: 2,
          roomType: propertyType === 'SHOP' ? 'STUDIO' : 'SINGLE',
          customRoomNumbers: (fc.customRoomNumbers || []).map((n) => n.trim()),
        };
      });

      if (currentMode === 'edit' && initialProperty) {
        await api.updateProperty(initialProperty.id, {
          name,
          address,
          propertyType,
          electricityRatePerUnit: elecRate,
          cleaningCharges,
          waterCharges,
          defaultRentDueDay: dueDay,
          floorsCount: normalizedConfigs.length,
          floorConfigs: normalizedConfigs,
          themeKey,
          logoData: logoData || '',
        });
      } else {
        await api.createPropertyWithRooms({
          name,
          address,
          propertyType,
          floorsCount: normalizedConfigs.length,
          floorNames: normalizedConfigs.map((f) => f.floorName),
          electricityRatePerUnit: elecRate,
          cleaningCharges,
          waterCharges,
          defaultRentDueDay: dueDay,
          floorConfigs: normalizedConfigs,
          themeKey,
          logoData: logoData || undefined,
        });
      }

      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save property');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const isReadOnly = currentMode === 'view';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl max-w-3xl w-full p-4 sm:p-6 shadow-2xl border border-[#e5ece8] max-h-[92vh] overflow-y-auto pb-safe">
        <div className="flex items-center justify-between pb-3 border-b border-[#e5ece8]">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#165b33]/10 text-[#165b33] flex items-center justify-center flex-shrink-0">
              {currentMode === 'view' ? <Eye className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-[#1c2b25] truncate">
                {currentMode === 'create'
                  ? 'Add Property & Customize Rooms'
                  : currentMode === 'edit'
                  ? `Edit: ${initialProperty?.name}`
                  : initialProperty?.name}
              </h2>
              <p className="text-xs text-[#5c7167]">
                Up to {MAX_FLOORS} floors (including Ground Floor) with custom room numbers
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {currentMode === 'view' && (
              <button
                type="button"
                onClick={() => setCurrentMode('edit')}
                className="btn-secondary text-xs py-1.5 px-3 min-h-[38px]"
              >
                <Edit3 className="w-3.5 h-3.5 mr-1" />
                Edit
              </button>
            )}
            <button
              onClick={onClose}
              className="text-[#5c7167] hover:text-[#1c2b25] p-2 rounded-lg hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center text-xs text-red-700 font-medium">
            <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1c2b25] mb-1">Property Name *</label>
              <input
                type="text"
                required
                disabled={isReadOnly}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Balaji PG (Men)"
                className="hod-input disabled:bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1c2b25] mb-1">Property Type *</label>
              <select
                disabled={isReadOnly}
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as any)}
                className="hod-input disabled:bg-gray-50"
              >
                <option value="PG">PG (Paying Guest)</option>
                <option value="SHOP">SHOP (Commercial)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1c2b25] mb-1">Complete Address *</label>
              <input
                type="text"
                required
                disabled={isReadOnly}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Plot 42, Sector 14, Gurugram, Haryana"
                className="hod-input disabled:bg-gray-50"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#f7faf8] p-3.5 rounded-xl border border-[#e5ece8]">
            <div>
              <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">Electricity (₹/kWh)</label>
              <input
                type="number"
                step="0.5"
                min="1"
                required
                disabled={isReadOnly}
                value={elecRate}
                onChange={(e) => setElecRate(Number(e.target.value))}
                className="hod-input disabled:bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">Sweeper / Cleaning (₹)</label>
              <input
                type="number"
                min="0"
                disabled={isReadOnly}
                value={cleaningCharges}
                onChange={(e) => setCleaningCharges(Number(e.target.value))}
                className="hod-input disabled:bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">Water Charges (₹)</label>
              <input
                type="number"
                min="0"
                disabled={isReadOnly}
                value={waterCharges}
                onChange={(e) => setWaterCharges(Number(e.target.value))}
                className="hod-input disabled:bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">
                Floors (Max {MAX_FLOORS})
              </label>
              <input
                type="number"
                min={currentMode === 'edit' && initialProperty?.floorsCount ? initialProperty.floorsCount : 1}
                max={maxAllowedFloors}
                disabled={isReadOnly}
                value={floorsCount}
                onChange={(e) => handleFloorsCountChange(Number(e.target.value))}
                className="hod-input disabled:bg-white"
              />
            </div>
          </div>

          {/* Appearance & Branding */}
          <div className="p-4 rounded-xl border border-[#e5ece8] bg-[#f7faf8] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-hod-primary" />
                <h3 className="text-sm font-bold text-[#1c2b25]">Appearance &amp; Branding</h3>
              </div>
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => {
                    setThemeKey('classic');
                    setLogoData('');
                  }}
                  className="text-xs font-semibold text-[#5c7167] hover:text-[#1c2b25] flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset to Default
                </button>
              )}
            </div>

            <ThemePresetGrid
              selectedKey={themeKey}
              onSelect={setThemeKey}
              disabled={isReadOnly}
              compact
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-3">
                {logoData ? (
                  <img src={logoData} alt="Property Logo" className="w-10 h-10 rounded-lg object-cover border border-[#e5ece8] bg-white" />
                ) : (
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                    style={{ backgroundColor: getPalette(themeKey).primary }}
                  >
                    {(name || 'P').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="text-xs">
                  <p className="font-semibold text-[#1c2b25]">{name || 'Property Preview'}</p>
                  <p className="text-[11px] text-[#5c7167]">Theme: {getPalette(themeKey).name}</p>
                </div>
              </div>

              {!isReadOnly && (
                <label className="btn-secondary text-xs py-1.5 px-3 min-h-[36px] cursor-pointer gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{logoData ? 'Change Logo' : 'Upload Logo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f || f.size > 1024 * 1024) return;
                      const reader = new FileReader();
                      reader.onload = () => setLogoData(reader.result as string);
                      reader.readAsDataURL(f);
                    }}
                  />
                </label>
              )}
            </div>
          </div>

          {/* Floor-wise Configuration with Editable Room Numbers */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Layers className="w-4 h-4 text-[#165b33]" />
                <h3 className="text-sm font-bold text-[#1c2b25]">Floor-wise Room Configuration</h3>
              </div>
              {!isReadOnly && floorsCount < maxAllowedFloors && (
                <button
                  type="button"
                  onClick={() => handleFloorsCountChange(floorsCount + 1)}
                  className="text-xs font-semibold text-[#165b33] hover:underline flex items-center"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Add Floor
                </button>
              )}
            </div>

            {floorConfigs.map((fc, idx) => {
              const existingFloorCount =
                currentMode === 'edit' && initialProperty?.floorConfigs?.[idx]?.roomCount
                  ? initialProperty.floorConfigs[idx].roomCount
                  : 1;
              return (
                <div key={idx} className="p-3.5 border border-[#e5ece8] rounded-xl bg-white space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">Floor Name</label>
                      <input
                        type="text"
                        disabled={isReadOnly}
                        value={fc.floorName}
                        onChange={(e) => handleUpdateFloor(idx, { floorName: e.target.value })}
                        className="hod-input text-xs py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">Rooms</label>
                      <input
                        type="number"
                        min={currentMode === 'edit' ? existingFloorCount : 1}
                        max="50"
                        disabled={isReadOnly}
                        value={fc.roomCount}
                        onChange={(e) => handleUpdateFloor(idx, { roomCount: Number(e.target.value) })}
                        className="hod-input text-xs py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">Base Rent (₹)</label>
                      <input
                        type="number"
                        min="500"
                        step="500"
                        disabled={isReadOnly}
                        value={fc.defaultRent}
                        onChange={(e) => handleUpdateFloor(idx, { defaultRent: Number(e.target.value) })}
                        className="hod-input text-xs py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5c7167] mb-1">Prefix / Pattern</label>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          disabled={isReadOnly || currentMode === 'edit'}
                          value={fc.prefix ?? defaultFloorPrefix(fc.floorNumber ?? idx, fc.floorName)}
                          onChange={(e) => handleUpdateFloor(idx, { prefix: e.target.value })}
                          placeholder="e.g. G-, A, 1"
                          className="hod-input text-xs py-2"
                        />
                        {currentMode === 'create' && (
                          <button
                            type="button"
                            onClick={() => handleRegenerateFloor(idx)}
                            title="Regenerate suggested room numbers"
                            className="px-2.5 rounded-xl border border-[#e5ece8] text-[#165b33] hover:bg-[#f7faf8]"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Individual Editable Room Numbers (Create Mode) */}
                  {currentMode === 'create' && fc.customRoomNumbers && (
                    <div>
                      <p className="text-[11px] font-semibold text-[#5c7167] mb-1.5">
                        Room Numbers Preview (click any to customize):
                      </p>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {fc.customRoomNumbers.map((rNum, rIdx) => {
                          const isDup = validation.duplicates.includes(rNum.trim());
                          const isEmpty = !rNum.trim();
                          return (
                            <input
                              key={rIdx}
                              type="text"
                              value={rNum}
                              onChange={(e) => handleEditRoomNumber(idx, rIdx, e.target.value)}
                              className={`px-2 py-1.5 text-xs font-mono font-semibold text-center rounded-lg border focus:outline-none ${
                                isDup || isEmpty
                                  ? 'border-red-400 bg-red-50 text-red-700'
                                  : 'border-[#e5ece8] bg-[#f7faf8] text-[#1c2b25] focus:border-[#165b33]'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {currentMode === 'edit' && (
              <p className="text-[11px] text-[#5c7167]">
                Updating a property only generates newly added rooms. Existing room numbers, custom rents, active tenant agreements, and past bills remain untouched.
              </p>
            )}

            {currentMode === 'create' && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-900">
                <div className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-600 flex-shrink-0" />
                  <span>
                    <strong>{validation.total}</strong> vacant rooms will be created across{' '}
                    <strong>{floorConfigs.length}</strong> floor(s).
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-3 border-t border-[#e5ece8]">
            <button type="button" onClick={onClose} className="btn-secondary w-full sm:w-auto">
              {isReadOnly ? 'Close' : 'Cancel'}
            </button>
            {!isReadOnly && (
              <button
                type="submit"
                disabled={submitting || (currentMode === 'create' && !validation.isValid)}
                className="btn-primary w-full sm:w-auto"
              >
                {submitting
                  ? 'Saving...'
                  : currentMode === 'edit'
                  ? 'Save Changes'
                  : `Create Property & ${validation.total} Rooms`}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

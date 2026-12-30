import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  CreditCard,
  Upload,
  Camera,
  CheckCircle2,
  AlertCircle,
  FileText,
  ArrowRight,
  RefreshCw,
  Search,
  ChevronDown,
  Info,
  X,
} from 'lucide-react';
import { ownerApi as api } from '@/owner/api/ownerApi';
import {
  Property,
  Room,
  AllocationPreviewResponse,
  RoomCollectionContextResponse,
} from '@/owner/types';
import { ResponsiveDialog } from '@/owner/components/ResponsiveDialog';
import { ReceiptPreviewModal } from '@/shared/components/ReceiptPreviewModal';
import { usePwaUpdate } from '@/shared/pwa/PwaUpdateProvider';

interface RecordCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialPropertyId?: string;
  initialRoomId?: string;
  initialTenantId?: string;
  initialAllocationType?: 'REGULAR' | 'ADVANCE_RENT' | 'ELECTRICITY_ONLY';
  initialAdvanceMonth?: string;
}

const PAYMENT_MODES: Array<{ value: 'UPI' | 'CASH' | 'BANK_TRANSFER' | 'CHEQUE'; label: string }> = [
  { value: 'UPI', label: 'UPI' },
  { value: 'CASH', label: 'Cash' },
  { value: 'BANK_TRANSFER', label: 'Bank' },
  { value: 'CHEQUE', label: 'Cheque' },
];

export const RecordCollectionModal: React.FC<RecordCollectionModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialPropertyId,
  initialRoomId,
  initialTenantId,
  initialAllocationType,
  initialAdvanceMonth,
}) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(false);

  const [selectedPropertyId, setSelectedPropertyId] = useState(initialPropertyId || '');
  const [selectedFloor, setSelectedFloor] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState(initialRoomId || '');
  const [roomSearch, setRoomSearch] = useState('');
  const [roomDropdownOpen, setRoomDropdownOpen] = useState(false);

  const [roomContext, setRoomContext] = useState<RoomCollectionContextResponse | null>(null);
  const [loadingContext, setLoadingContext] = useState(false);
  const [showRoomInfo, setShowRoomInfo] = useState(false);

  const [amount, setAmount] = useState<number | ''>('');
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'CASH' | 'BANK_TRANSFER' | 'CHEQUE' | 'OTHER'>('UPI');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [remarks, setRemarks] = useState('');
  const [showMoreDetails, setShowMoreDetails] = useState(false);

  const [attachmentBase64, setAttachmentBase64] = useState<string | null>(null);
  const [attachmentFilename, setAttachmentFilename] = useState<string | null>(null);
  const [attachmentContentType, setAttachmentContentType] = useState<string | null>(null);
  const [attachmentPreviewUrl, setAttachmentPreviewUrl] = useState<string | null>(null);

  const [allocationLoading, setAllocationLoading] = useState(false);
  const [allocationPreview, setAllocationPreview] = useState<AllocationPreviewResponse | null>(null);
  const [previewError, setPreviewError] = useState('');
  const previewSeqRef = useRef(0);

  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [createdReceipt, setCreatedReceipt] = useState<{ id: string; receiptNumber: string; amount: number } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const roomComboRef = useRef<HTMLDivElement>(null);
  const { setTransactionBusy } = usePwaUpdate();

  useEffect(() => {
    setTransactionBusy(submitting);
    return () => setTransactionBusy(false);
  }, [submitting, setTransactionBusy]);

  useEffect(() => {
    if (isOpen) {
      setIdempotencyKey(`col-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`);
      setErrorMessage('');
      setSuccessMessage('');
      setRoomSearch('');
      setRoomDropdownOpen(false);
      setShowRoomInfo(false);
      setAmount('');
      setReferenceNumber('');
      setRemarks('');
      setShowMoreDetails(false);
      setAllocationPreview(null);
      setPreviewError('');
      setRoomContext(null);
      loadData();
    }
  }, [isOpen]);

  // Close room dropdown on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (roomComboRef.current && !roomComboRef.current.contains(e.target as Node)) {
        setRoomDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const loadData = async () => {
    setLoadingInitial(true);
    try {
      const [propsRes, roomsRes] = await Promise.all([api.getProperties(), api.getRooms()]);
      const propList = propsRes || [];
      const roomList = roomsRes || [];
      setProperties(propList);
      setRooms(roomList);

      if (initialRoomId) {
        const rm = roomList.find((r) => r.id === initialRoomId);
        if (rm) {
          setSelectedPropertyId(rm.propertyId);
          setSelectedFloor(rm.floor || 'Ground Floor');
          setSelectedRoomId(rm.id);
          return;
        }
      }
      if (initialTenantId) {
        const rm = roomList.find((r) => r.currentTenantId === initialTenantId);
        if (rm) {
          setSelectedPropertyId(rm.propertyId);
          setSelectedFloor(rm.floor || 'Ground Floor');
          setSelectedRoomId(rm.id);
          return;
        }
      }
      if (initialPropertyId) {
        setSelectedPropertyId(initialPropertyId);
      } else if (propList.length === 1) {
        setSelectedPropertyId(propList[0].id);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load properties and rooms');
    } finally {
      setLoadingInitial(false);
    }
  };

  const availableFloors = useMemo(() => {
    if (!selectedPropertyId) return [];
    const set = new Set<string>();
    rooms
      .filter((r) => r.propertyId === selectedPropertyId && !r.archived)
      .forEach((r) => set.add(r.floor || 'Ground Floor'));
    return Array.from(set);
  }, [rooms, selectedPropertyId]);

  useEffect(() => {
    if (selectedPropertyId && availableFloors.length === 1 && selectedFloor !== availableFloors[0]) {
      setSelectedFloor(availableFloors[0]);
    }
  }, [selectedPropertyId, availableFloors]);

  const filteredRooms = useMemo(() => {
    const q = roomSearch.trim().toLowerCase();
    return rooms.filter((r) => {
      if (r.archived) return false;
      if (selectedPropertyId && r.propertyId !== selectedPropertyId) return false;
      if (selectedFloor && (r.floor || 'Ground Floor') !== selectedFloor) return false;
      if (q) {
        const matchNum = r.roomNumber.toLowerCase().includes(q);
        const matchTenant = (r.currentTenantName || '').toLowerCase().includes(q);
        if (!matchNum && !matchTenant) return false;
      }
      return true;
    });
  }, [rooms, selectedPropertyId, selectedFloor, roomSearch]);

  const selectedRoomObj = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) || null,
    [rooms, selectedRoomId]
  );

  // Fetch room context whenever selected room changes
  useEffect(() => {
    if (!selectedRoomId) {
      setRoomContext(null);
      return;
    }
    let cancelled = false;
    const fetchContext = async () => {
      setLoadingContext(true);
      try {
        const ctx = await api.getRoomCollectionContext(selectedRoomId);
        if (!cancelled) {
          setRoomContext(ctx);
          setErrorMessage('');
        }
      } catch (err: any) {
        if (!cancelled) {
          setRoomContext(null);
          setErrorMessage(err.message || 'Failed to load room details');
        }
      } finally {
        if (!cancelled) setLoadingContext(false);
      }
    };
    fetchContext();
    return () => {
      cancelled = true;
    };
  }, [selectedRoomId]);

  // Instant 0ms local fallback matching backend automatic allocation rules
  const localPreview = useMemo<AllocationPreviewResponse | null>(() => {
    const numAmount = typeof amount === 'number' && !Number.isNaN(amount) ? amount : 0;
    if (!roomContext || numAmount <= 0) return null;

    const unitPrice = roomContext.electricityUnitPrice > 0 ? roomContext.electricityUnitPrice : 10.5;
    const prevReading = roomContext.paidThroughReading ?? roomContext.currentElectricityReading ?? 0;
    let pool = Math.round(numAmount * 100) / 100;

    let rentAllocated = 0;
    let cleaningAllocated = 0;
    let waterAllocated = 0;
    let advanceAmount = 0;
    const advanceBreakup: Array<{
      month: string;
      monthLabel: string;
      rentAmount: number;
      cleaningAmount: number;
      waterAmount: number;
      totalAmount: number;
    }> = [];

    if (roomContext.totalMaturedOutstanding > 0) {
      // Settle matured rent -> sweeper -> water
      const rentCap = Math.min(roomContext.applicableMonthlyRent, roomContext.totalMaturedOutstanding);
      const cleanCap = Math.min(
        roomContext.cleaningCharges,
        Math.max(0, roomContext.totalMaturedOutstanding - rentCap)
      );
      const waterCap = Math.min(
        roomContext.waterCharges,
        Math.max(0, roomContext.totalMaturedOutstanding - rentCap - cleanCap)
      );

      rentAllocated = Math.min(pool, rentCap);
      pool = Math.round((pool - rentAllocated) * 100) / 100;
      cleaningAllocated = Math.min(pool, cleanCap);
      pool = Math.round((pool - cleaningAllocated) * 100) / 100;
      waterAllocated = Math.min(pool, waterCap);
      pool = Math.round((pool - waterAllocated) * 100) / 100;
    } else {
      // Automatically allocate to next unpaid future rental month
      const targetDate = initialAdvanceMonth
        ? new Date(`${initialAdvanceMonth}-01T00:00:00`)
        : new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1);
      const mKey = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}`;
      const mLabel = targetDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

      rentAllocated = Math.min(pool, roomContext.applicableMonthlyRent);
      pool = Math.round((pool - rentAllocated) * 100) / 100;
      cleaningAllocated = Math.min(pool, roomContext.cleaningCharges);
      pool = Math.round((pool - cleaningAllocated) * 100) / 100;
      waterAllocated = Math.min(pool, roomContext.waterCharges);
      pool = Math.round((pool - waterAllocated) * 100) / 100;

      advanceAmount = Math.round((rentAllocated + cleaningAllocated + waterAllocated) * 100) / 100;
      if (advanceAmount > 0) {
        advanceBreakup.push({
          month: mKey,
          monthLabel: mLabel,
          rentAmount: rentAllocated,
          cleaningAmount: cleaningAllocated,
          waterAmount: waterAllocated,
          totalAmount: advanceAmount,
        });
      }
    }

    const electricityAmount = pool > 0 ? pool : 0;
    const units =
      electricityAmount > 0 && unitPrice > 0
        ? Math.round((electricityAmount / unitPrice) * 1000) / 1000
        : 0;

    return {
      tenantId: roomContext.tenantId || '',
      tenantName: roomContext.tenantName || '',
      amount: numAmount,
      amountReceived: numAmount,
      totalOutstanding: roomContext.totalMaturedOutstanding,
      allocations: [],
      unallocatedCredit: 0,
      remainingBalance: Math.max(0, roomContext.totalMaturedOutstanding - (numAmount - advanceAmount)),
      rentAmount: rentAllocated,
      cleaningAmount: cleaningAllocated,
      waterAmount: waterAllocated,
      maintenanceAmount: Math.round((cleaningAllocated + waterAllocated) * 100) / 100,
      electricityAmount,
      electricityUnitPrice: unitPrice,
      electricityUnits: units,
      previousReading: prevReading,
      calculatedNewReading: Math.round((prevReading + units) * 1000) / 1000,
      allocationType: advanceAmount > 0 ? 'ADVANCE_RENT' : 'REGULAR',
      advanceAmount,
      remainingUnallocatedAmount: 0,
      advanceBreakup,
    };
  }, [amount, roomContext, initialAdvanceMonth]);

  const effectivePreview = allocationPreview || localPreview;

  // Sync with backend previewAllocation (with sequence guard against stale responses)
  useEffect(() => {
    const numAmount = typeof amount === 'number' && !Number.isNaN(amount) ? amount : 0;
    if (selectedRoomId && roomContext?.tenantId && numAmount > 0) {
      const seq = ++previewSeqRef.current;
      const timer = setTimeout(async () => {
        setAllocationLoading(true);
        setPreviewError('');
        try {
          const preview = await api.previewAllocation({
            roomId: selectedRoomId,
            tenantId: roomContext.tenantId,
            amount: numAmount,
            allocationType: initialAllocationType || 'REGULAR',
            advanceMonths: initialAdvanceMonth ? [initialAdvanceMonth] : [],
            includeAdvanceMaintenance: true,
            allocateExcessToElectricity: true,
          });
          if (seq === previewSeqRef.current) {
            setAllocationPreview(preview);
            setPreviewError('');
          }
        } catch (err: any) {
          if (seq === previewSeqRef.current) {
            setAllocationPreview(null);
            setPreviewError(err?.message || 'Unable to calculate payment breakup.');
          }
        } finally {
          if (seq === previewSeqRef.current) {
            setAllocationLoading(false);
          }
        }
      }, 150);
      return () => clearTimeout(timer);
    } else {
      previewSeqRef.current += 1;
      setAllocationLoading(false);
      setAllocationPreview(null);
      setPreviewError('');
    }
  }, [selectedRoomId, roomContext?.tenantId, amount, initialAllocationType, initialAdvanceMonth]);

  const handlePropertyChange = (propId: string) => {
    setSelectedPropertyId(propId);
    setSelectedFloor('');
    setSelectedRoomId('');
    setRoomSearch('');
    setRoomContext(null);
    setAllocationPreview(null);
  };

  const handleFloorChange = (floor: string) => {
    setSelectedFloor(floor);
    setSelectedRoomId('');
    setRoomSearch('');
    setRoomContext(null);
    setAllocationPreview(null);
  };

  const handleFileUpload = (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('File size exceeds 10MB limit.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setAttachmentBase64(result.split(',')[1]);
      setAttachmentFilename(file.name);
      setAttachmentContentType(file.type);
      setAttachmentPreviewUrl(result);
      setErrorMessage('');
    };
    reader.readAsDataURL(file);
  };

  const removeAttachment = () => {
    setAttachmentBase64(null);
    setAttachmentFilename(null);
    setAttachmentContentType(null);
    setAttachmentPreviewUrl(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage('');

    if (!selectedRoomId || !roomContext) {
      setErrorMessage('Please select a property, floor, and room.');
      return;
    }
    if (!roomContext.tenantId) {
      setErrorMessage('Selected room has no active tenant assigned.');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setErrorMessage('Please enter a valid collection amount greater than ₹0.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.recordPayment({
        tenantId: roomContext.tenantId,
        roomId: selectedRoomId,
        amount: Number(amount),
        paymentMode,
        paymentDate,
        referenceNumber: referenceNumber || undefined,
        notes: remarks || undefined,
        floor: selectedFloor || roomContext.floor,
        idempotencyKey,
        attachmentBase64: attachmentBase64 || undefined,
        attachmentFilename: attachmentFilename || undefined,
        attachmentContentType: attachmentContentType || undefined,
        confirmPhysicalMeterReading: false,
        allocationType: initialAllocationType || 'REGULAR',
        advanceMonths: initialAdvanceMonth ? [initialAdvanceMonth] : [],
        includeAdvanceMaintenance: true,
        allocateExcessToElectricity: true,
      });

      setSuccessMessage(
        `Payment of ₹${res.amount.toLocaleString('en-IN')} collected! Receipt #${res.receiptNumber}`
      );
      setCreatedReceipt({ id: res.id, receiptNumber: res.receiptNumber, amount: res.amount });
      onSuccess();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  const formatUnits = (v?: number) =>
    Number(v ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

  const advanceLabel =
    effectivePreview?.advanceBreakup && effectivePreview.advanceBreakup.length > 0
      ? `Advance – ${effectivePreview.advanceBreakup.map((a) => a.monthLabel).join(', ')}`
      : null;

  return (
    <ResponsiveDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Collect Payment"
      icon={<CreditCard className="w-5 h-5" />}
      maxWidthClass="max-w-lg"
    >
      {errorMessage && (
        <div className="mb-3 p-2.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="mb-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {loadingInitial ? (
        <div className="py-10 text-center text-sm text-[var(--text-muted)]">Loading...</div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* 2. Property, Floor and Room selection */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Property
                </label>
                <select
                  value={selectedPropertyId}
                  onChange={(e) => handlePropertyChange(e.target.value)}
                  required
                  className="hod-input"
                >
                  <option value="">Select Property</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Floor
                </label>
                <select
                  value={selectedFloor}
                  disabled={!selectedPropertyId}
                  onChange={(e) => handleFloorChange(e.target.value)}
                  className="hod-input disabled:opacity-60"
                >
                  <option value="">All Floors</option>
                  {availableFloors.map((fl) => (
                    <option key={fl} value={fl}>
                      {fl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Single Searchable Room Dropdown */}
            <div ref={roomComboRef} className="relative">
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Room
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  disabled={!selectedPropertyId}
                  value={
                    roomDropdownOpen
                      ? roomSearch
                      : selectedRoomObj
                      ? `Room ${selectedRoomObj.roomNumber}${
                          selectedRoomObj.currentTenantName
                            ? ` — ${selectedRoomObj.currentTenantName}`
                            : ' (Vacant)'
                        }`
                      : roomSearch
                  }
                  onFocus={() => {
                    setRoomDropdownOpen(true);
                    setRoomSearch('');
                  }}
                  onChange={(e) => {
                    setRoomSearch(e.target.value);
                    setRoomDropdownOpen(true);
                  }}
                  placeholder="Search room or tenant..."
                  className="hod-input pl-9 pr-9 font-medium disabled:opacity-60"
                />
                {selectedRoomId && !roomDropdownOpen ? (
                  <button
                    type="button"
                    aria-label="Clear room selection"
                    onClick={() => {
                      setSelectedRoomId('');
                      setRoomSearch('');
                      setRoomContext(null);
                      setRoomDropdownOpen(true);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : (
                  <ChevronDown className="w-4 h-4 text-[var(--text-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                )}
              </div>

              {roomDropdownOpen && selectedPropertyId && (
                <div className="absolute z-30 mt-1 w-full max-h-52 overflow-y-auto rounded-xl border border-[var(--border-color)] bg-[var(--card-background)] shadow-lg divide-y divide-[var(--border-color)]">
                  {filteredRooms.length === 0 ? (
                    <div className="px-3 py-2.5 text-xs text-[var(--text-muted)]">No matching rooms</div>
                  ) : (
                    filteredRooms.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setSelectedRoomId(r.id);
                          setRoomSearch('');
                          setRoomDropdownOpen(false);
                        }}
                        className={`w-full px-3 py-2.5 text-left text-xs flex items-center justify-between hover:bg-[var(--surface-background)] ${
                          r.id === selectedRoomId ? 'bg-[var(--hod-primary-soft)] font-bold' : ''
                        }`}
                      >
                        <span className="font-semibold text-[var(--text-primary)]">
                          Room {r.roomNumber}
                        </span>
                        <span className="text-[var(--text-muted)] truncate ml-2">
                          {r.currentTenantName || 'Vacant'}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 3. Compact Room & Outstanding Summary */}
          {loadingContext && (
            <div className="py-2 text-xs text-[var(--text-muted)] text-center">
              Loading room summary...
            </div>
          )}

          {roomContext && (
            <div className="p-3 rounded-xl border border-[var(--border-color)] bg-[var(--surface-background)] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                    Room {roomContext.roomNumber} · {roomContext.tenantName || 'Vacant'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowRoomInfo((p) => !p)}
                    aria-label="Room charge details"
                    title="View charge & due details"
                    className="p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--primary)] hover:bg-[var(--card-background)] flex-shrink-0"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="text-[11px] text-[var(--text-muted)] mr-1">Outstanding:</span>
                  <span
                    className={`text-sm font-extrabold ${
                      roomContext.totalMaturedOutstanding > 0
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-[var(--primary)]'
                    }`}
                  >
                    ₹{roomContext.totalMaturedOutstanding.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-[var(--text-muted)] pt-1.5 border-t border-[var(--border-color)]">
                <span>
                  Rent:{' '}
                  <strong className="text-[var(--text-primary)]">
                    ₹{roomContext.applicableMonthlyRent.toLocaleString('en-IN')}
                  </strong>
                </span>
                <span>
                  Maint:{' '}
                  <strong className="text-[var(--text-primary)]">
                    ₹{(roomContext.cleaningCharges + roomContext.waterCharges).toLocaleString('en-IN')}
                  </strong>
                </span>
                <span>
                  Paid-Through:{' '}
                  <strong className="text-[var(--text-primary)]">
                    {formatUnits(roomContext.paidThroughReading ?? roomContext.currentElectricityReading)} units
                  </strong>
                </span>
              </div>

              {showRoomInfo && (
                <div className="pt-2 border-t border-[var(--border-color)] grid grid-cols-2 gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <div>
                    Previous Dues:{' '}
                    <strong className="text-[var(--text-primary)]">
                      ₹{roomContext.previousOutstanding.toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div>
                    Due Date:{' '}
                    <strong className="text-[var(--text-primary)]">
                      {roomContext.rentDueDay || 5}th of month
                    </strong>
                  </div>
                  <div>
                    Sweeper / Water:{' '}
                    <strong className="text-[var(--text-primary)]">
                      ₹{roomContext.cleaningCharges} / ₹{roomContext.waterCharges}
                    </strong>
                  </div>
                  <div>
                    Electricity Rate:{' '}
                    <strong className="text-[var(--text-primary)]">
                      ₹{roomContext.electricityUnitPrice}/unit
                    </strong>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. Collection Amount Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Collection Amount (₹)
              </label>
              {roomContext && roomContext.totalMaturedOutstanding > 0 && (
                <button
                  type="button"
                  onClick={() => setAmount(roomContext.totalMaturedOutstanding)}
                  className="text-xs font-semibold text-[var(--primary)] hover:underline"
                >
                  Fill Dues (₹{roomContext.totalMaturedOutstanding.toLocaleString('en-IN')})
                </button>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-[var(--primary)]">
                ₹
              </span>
              <input
                type="number"
                inputMode="decimal"
                min="1"
                step="any"
                placeholder="Enter amount (e.g. 6000)"
                value={amount}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '') {
                    setAmount('');
                  } else {
                    const parsed = parseFloat(val);
                    setAmount(Number.isNaN(parsed) ? '' : parsed);
                  }
                }}
                required
                className="hod-input pl-9 text-lg font-bold"
              />
            </div>
          </div>

          {/* 5. Live Payment Breakup with Electricity Reading Impact */}
          {typeof amount === 'number' && amount > 0 && roomContext && (
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--card-background)] overflow-hidden">
              {previewError ? (
                <div className="p-3 text-xs text-red-700 bg-red-50 dark:bg-red-950/30 dark:text-red-300">
                  {previewError}
                </div>
              ) : effectivePreview ? (
                <div className="divide-y divide-[var(--border-color)] text-sm">
                  {/* Base Rent */}
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-[var(--text-primary)]">Base Rent</p>
                      {advanceLabel && (
                        <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                          {advanceLabel}
                        </p>
                      )}
                    </div>
                    <span className="font-bold text-[var(--text-primary)]">
                      ₹{(effectivePreview.rentAmount ?? 0).toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* Maintenance (Sweeper + Water) */}
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="font-medium text-[var(--text-primary)]">
                      Maintenance (Sweeper + Water)
                    </span>
                    <span className="font-bold text-[var(--text-primary)]">
                      ₹{(
                        (effectivePreview.cleaningAmount ?? 0) +
                        (effectivePreview.waterAmount ?? 0)
                      ).toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* Electricity + Compact Reading Impact */}
                  <div className="px-3.5 py-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[var(--text-primary)]">Electricity</span>
                      <span className="font-bold text-[var(--primary)]">
                        ₹{(effectivePreview.electricityAmount ?? 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    {(effectivePreview.electricityAmount ?? 0) > 0 && (
                      <div className="text-[11px] text-[var(--text-muted)] space-y-0.5">
                        <p>
                          ₹{effectivePreview.electricityUnitPrice}/unit · +
                          {formatUnits(effectivePreview.electricityUnits)} units
                        </p>
                        <p className="font-semibold text-[var(--text-secondary)]">
                          Meter: {formatUnits(effectivePreview.previousReading)} →{' '}
                          {formatUnits(effectivePreview.calculatedNewReading)} units (+
                          {formatUnits(effectivePreview.electricityUnits)})
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Total */}
                  <div className="px-3.5 py-2.5 bg-[var(--hod-primary-soft)] flex items-center justify-between">
                    <span className="text-sm font-bold text-[var(--hod-primary-soft-text)]">
                      Total
                    </span>
                    <span className="text-base font-extrabold text-[var(--hod-primary-soft-text)]">
                      ₹{(effectivePreview.amountReceived ?? Number(amount)).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* 6. Payment Method */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Payment Method
            </label>
            <div className="grid grid-cols-4 gap-2">
              {PAYMENT_MODES.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setPaymentMode(m.value)}
                  className={`min-h-[40px] rounded-xl text-xs font-semibold border transition-colors ${
                    paymentMode === m.value
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent'
                      : 'bg-[var(--card-background)] text-[var(--text-primary)] border-[var(--border-color)] hover:bg-[var(--surface-background)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* 7. Collapsed More Details */}
          <div className="border border-[var(--border-color)] rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowMoreDetails((p) => !p)}
              className="w-full px-3.5 py-2.5 bg-[var(--surface-background)] flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]"
            >
              <span>More Details (Date, UTR, Notes, Proof)</span>
              <ChevronDown
                className={`w-4 h-4 text-[var(--text-muted)] transition-transform ${
                  showMoreDetails ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showMoreDetails && (
              <div className="p-3.5 space-y-3 border-t border-[var(--border-color)] bg-[var(--card-background)]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                      Payment Date
                    </label>
                    <input
                      type="date"
                      value={paymentDate}
                      onChange={(e) => setPaymentDate(e.target.value)}
                      className="hod-input"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                      UTR / Transaction Ref
                    </label>
                    <input
                      type="text"
                      placeholder="Optional reference"
                      value={referenceNumber}
                      onChange={(e) => setReferenceNumber(e.target.value)}
                      className="hod-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                    Notes
                  </label>
                  <input
                    type="text"
                    placeholder="Optional notes"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="hod-input"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                    Payment Proof
                  </label>
                  {attachmentFilename ? (
                    <div className="flex items-center justify-between p-2 rounded-lg border border-[var(--border-color)] bg-[var(--surface-background)]">
                      <div className="flex items-center gap-2 truncate">
                        {attachmentContentType?.startsWith('image/') && attachmentPreviewUrl ? (
                          <img src={attachmentPreviewUrl} alt="Proof" className="w-8 h-8 object-cover rounded" />
                        ) : (
                          <FileText className="w-4 h-4 text-[var(--primary)]" />
                        )}
                        <span className="text-xs truncate">{attachmentFilename}</span>
                      </div>
                      <button type="button" onClick={removeAttachment} className="text-xs text-red-600 font-semibold px-2">
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-secondary text-xs gap-1.5 min-h-[38px]">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                      </button>
                      <button type="button" onClick={() => cameraInputRef.current?.click()} className="btn-secondary text-xs gap-1.5 min-h-[38px]">
                        <Camera className="w-3.5 h-3.5" />
                        <span>Camera</span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,application/pdf"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleFileUpload(f);
                        }}
                      />
                      <input
                        ref={cameraInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleFileUpload(f);
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 8. Sticky Cancel & Collect Payment Footer */}
          <div className="sticky bottom-0 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-[var(--dialog-background)] border-t border-[var(--border-color)] flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <button type="button" onClick={onClose} disabled={submitting} className="btn-secondary w-full sm:w-auto">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || allocationLoading || !!previewError || !roomContext?.tenantId || !amount || Number(amount) <= 0}
              className="btn-primary w-full sm:w-auto gap-2"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Recording...</span>
                </>
              ) : (
                <>
                  <span>
                    Collect {amount && Number(amount) > 0 ? `₹${Number(amount).toLocaleString('en-IN')} ` : ''}Payment
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      <ReceiptPreviewModal
        isOpen={!!createdReceipt}
        onClose={() => {
          setCreatedReceipt(null);
          onClose();
        }}
        receiptEndpoint={createdReceipt ? `/owner/collections/${createdReceipt.id}/receipt` : null}
        receiptNumber={createdReceipt?.receiptNumber}
        shareTitle={`Receipt #${createdReceipt?.receiptNumber || ''}`}
        shareText={`Payment of ₹${createdReceipt?.amount?.toLocaleString('en-IN') || ''} received`}
      />
    </ResponsiveDialog>
  );
};

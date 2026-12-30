import React, { useState, useEffect, useMemo } from 'react';
import { IndianRupee, Search, Eye, Download, WalletCards } from 'lucide-react';
import { Payment, Property, Room } from '@/owner/types';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { RecordCollectionModal } from '@/owner/components/RecordCollectionModal';
import { CollectionDetailModal } from '@/owner/components/CollectionDetailModal';
import { ReceiptPreviewModal } from '@/shared/components/ReceiptPreviewModal';

export const CollectionsPage: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [selectedFloor, setSelectedFloor] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Modals
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [detailModalPayment, setDetailModalPayment] = useState<Payment | null>(null);
  const [receiptModalPayment, setReceiptModalPayment] = useState<Payment | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [payData, propData, roomData] = await Promise.all([
        api.getPayments(),
        api.getProperties(),
        api.getRooms(),
      ]);
      setPayments(payData || []);
      setProperties(propData || []);
      setRooms(roomData || []);
    } catch {
      // keep empty state on error
    } finally {
      setLoading(false);
    }
  };

  const availableFloors = useMemo(() => {
    const set = new Set<string>();
    rooms
      .filter((r) => !selectedPropertyId || r.propertyId === selectedPropertyId)
      .forEach((r) => set.add(r.floor || 'Ground Floor'));
    return Array.from(set);
  }, [rooms, selectedPropertyId]);

  const availableRooms = useMemo(() => {
    return rooms.filter((r) => {
      if (selectedPropertyId && r.propertyId !== selectedPropertyId) return false;
      if (selectedFloor && (r.floor || 'Ground Floor') !== selectedFloor) return false;
      return true;
    });
  }, [rooms, selectedPropertyId, selectedFloor]);

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return payments.filter((p) => {
      if (selectedPropertyId && p.propertyId !== selectedPropertyId) return false;
      if (selectedFloor && (p.floor || 'Ground Floor') !== selectedFloor) return false;
      if (selectedRoomId && p.roomId !== selectedRoomId) return false;
      if (paymentMethodFilter !== 'ALL') {
        const mode = (p.paymentMode || p.paymentMethod || '').toUpperCase();
        if (mode !== paymentMethodFilter) return false;
      }
      if (fromDate && p.paymentDate && p.paymentDate < fromDate) return false;
      if (toDate && p.paymentDate && p.paymentDate > toDate) return false;
      if (q) {
        const matchTenant = (p.tenantName || '').toLowerCase().includes(q);
        const matchRoom = (p.roomNumber || '').toLowerCase().includes(q);
        const matchReceipt = (p.receiptNumber || '').toLowerCase().includes(q);
        if (!matchTenant && !matchRoom && !matchReceipt) return false;
      }
      return true;
    });
  }, [payments, selectedPropertyId, selectedFloor, selectedRoomId, paymentMethodFilter, fromDate, toDate, searchQuery]);

  const getComponentAmount = (p: Payment, type: 'RENT' | 'MAINTENANCE' | 'ELECTRICITY') => {
    if (type === 'RENT' && p.rentAmount !== undefined && p.rentAmount > 0) return p.rentAmount;
    if (type === 'MAINTENANCE' && p.maintenanceAmount !== undefined && p.maintenanceAmount > 0) return p.maintenanceAmount;
    if (type === 'ELECTRICITY' && p.electricityAmount !== undefined && p.electricityAmount > 0) return p.electricityAmount;
    if (p.allocations && p.allocations.length > 0) {
      return p.allocations
        .filter((a) => {
          const ct = (a.chargeType || '').toUpperCase();
          if (type === 'MAINTENANCE') return ct === 'MAINTENANCE' || ct === 'CLEANING' || ct === 'WATER';
          return ct === type;
        })
        .reduce((s, a) => s + (a.allocatedAmount || 0), 0);
    }
    return type === 'RENT' ? p.amount : 0;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1c2b25]">Collections</h1>
          <p className="text-sm text-[#5c7167]">
            View collection history and record new rent, maintenance & electricity payments
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowRecordModal(true)}
          className="btn-primary gap-2"
        >
          <IndianRupee className="w-4 h-4 stroke-[2.5]" />
          <span>Collect</span>
        </button>
      </div>

      {/* Filters */}
      <div className="hod-card p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5c7167] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tenant, room #, receipt..."
              className="hod-input pl-10 text-sm"
            />
          </div>

          <select
            value={selectedPropertyId}
            onChange={(e) => {
              setSelectedPropertyId(e.target.value);
              setSelectedFloor('');
              setSelectedRoomId('');
            }}
            className="hod-input text-sm"
          >
            <option value="">All Properties</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={selectedFloor}
            onChange={(e) => {
              setSelectedFloor(e.target.value);
              setSelectedRoomId('');
            }}
            className="hod-input text-sm"
          >
            <option value="">All Floors</option>
            {availableFloors.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>

          <select
            value={selectedRoomId}
            onChange={(e) => setSelectedRoomId(e.target.value)}
            className="hod-input text-sm"
          >
            <option value="">All Rooms</option>
            {availableRooms.map((r) => (
              <option key={r.id} value={r.id}>
                Room {r.roomNumber}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#e5ece8]">
          <select
            value={paymentMethodFilter}
            onChange={(e) => setPaymentMethodFilter(e.target.value)}
            className="hod-input text-sm"
          >
            <option value="ALL">All Payment Methods</option>
            <option value="UPI">UPI</option>
            <option value="CASH">Cash</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
            <option value="CHEQUE">Cheque</option>
          </select>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="From Date"
            className="hod-input text-sm"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            aria-label="To Date"
            className="hod-input text-sm"
          />
        </div>
      </div>

      {/* Collection History: Mobile Cards (< md) + Desktop Table (>= md) */}
      <div className="hod-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#5c7167]">Loading collections history...</div>
        ) : filteredPayments.length === 0 ? (
          <div className="p-10 text-center">
            <WalletCards className="w-10 h-10 text-[#5c7167]/50 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-[#1c2b25]">No collections found</h3>
            <p className="text-xs text-[#5c7167] mt-1">
              Click "Collect" to record a payment or adjust your filters.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-[#e5ece8]">
              {filteredPayments.map((col) => {
                const rentAmt = getComponentAmount(col, 'RENT');
                const maintAmt = getComponentAmount(col, 'MAINTENANCE');
                const elecAmt = getComponentAmount(col, 'ELECTRICITY');
                return (
                  <div key={col.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs text-[#5c7167]">
                          {col.paymentDate} • {col.receiptNumber}
                        </p>
                        <p className="text-base font-bold text-[#1c2b25] truncate">{col.tenantName}</p>
                        <p className="text-xs text-[#5c7167]">
                          {col.propertyName} • {col.floor || 'Ground Floor'} • Room {col.roomNumber}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-base font-extrabold text-[#165b33]">
                          ₹{Number(col.amount).toLocaleString('en-IN')}
                        </p>
                        <span className="inline-block px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-[10px] font-semibold">
                          {col.paymentMode || col.paymentMethod || 'UPI'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-[#f7faf8] p-2.5 rounded-xl text-xs">
                      <div>
                        <p className="text-[10px] text-[#5c7167]">Rent</p>
                        <p className="font-semibold text-[#1c2b25]">₹{rentAmt.toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#5c7167]">Maint.</p>
                        <p className="font-semibold text-[#1c2b25]">₹{maintAmt.toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#5c7167]">Electricity</p>
                        <p className="font-semibold text-[#165b33]">₹{elecAmt.toLocaleString('en-IN')}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setDetailModalPayment(col)}
                        className="btn-secondary text-xs py-2 px-3 min-h-[40px]"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View Details
                      </button>
                      <button
                        onClick={() => setReceiptModalPayment(col)}
                        className="btn-primary text-xs py-2 px-3 min-h-[40px]"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Receipt
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#f7faf8] border-b border-[#e5ece8] text-[11px] font-semibold text-[#5c7167] uppercase tracking-wider">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Property</th>
                    <th className="py-3 px-4">Floor & Room</th>
                    <th className="py-3 px-4">Tenant</th>
                    <th className="py-3 px-4 text-right">Total</th>
                    <th className="py-3 px-4 text-right">Rent</th>
                    <th className="py-3 px-4 text-right">Maintenance</th>
                    <th className="py-3 px-4 text-right">Electricity</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5ece8]">
                  {filteredPayments.map((col) => {
                    const rentAmt = getComponentAmount(col, 'RENT');
                    const maintAmt = getComponentAmount(col, 'MAINTENANCE');
                    const elecAmt = getComponentAmount(col, 'ELECTRICITY');
                    return (
                      <tr key={col.id} className="hover:bg-[#f7faf8]/60 transition-colors">
                        <td className="py-3 px-4 text-xs text-[#5c7167] whitespace-nowrap">{col.paymentDate}</td>
                        <td className="py-3 px-4 text-xs font-medium text-[#1c2b25]">{col.propertyName}</td>
                        <td className="py-3 px-4 text-xs text-[#5c7167]">
                          {col.floor || 'Ground Floor'} • <strong className="text-[#1c2b25]">{col.roomNumber}</strong>
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#1c2b25]">{col.tenantName}</td>
                        <td className="py-3 px-4 text-right font-bold text-[#165b33]">
                          ₹{Number(col.amount).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right text-xs text-[#1c2b25]">
                          ₹{rentAmt.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right text-xs text-[#1c2b25]">
                          ₹{maintAmt.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right text-xs text-[#1c2b25]">
                          ₹{elecAmt.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-xs font-medium">
                            {col.paymentMode || col.paymentMethod || 'UPI'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => setDetailModalPayment(col)}
                              className="p-2 bg-[#f7faf8] hover:bg-[#e8f4ec] text-[#165b33] rounded-lg border border-[#e5ece8]"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setReceiptModalPayment(col)}
                              className="p-2 bg-[#f7faf8] hover:bg-[#e8f4ec] text-[#165b33] rounded-lg border border-[#e5ece8]"
                              title="View / Download Receipt"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <RecordCollectionModal
        isOpen={showRecordModal}
        onClose={() => setShowRecordModal(false)}
        onSuccess={loadData}
      />

      <CollectionDetailModal
        isOpen={!!detailModalPayment}
        onClose={() => setDetailModalPayment(null)}
        payment={detailModalPayment}
        onPaymentUpdated={loadData}
      />

      <ReceiptPreviewModal
        isOpen={!!receiptModalPayment}
        onClose={() => setReceiptModalPayment(null)}
        receiptEndpoint={receiptModalPayment ? `/owner/collections/${receiptModalPayment.id}/receipt` : null}
        receiptNumber={receiptModalPayment?.receiptNumber}
        shareTitle={`Receipt #${receiptModalPayment?.receiptNumber || ''}`}
        shareText={`Payment of ₹${receiptModalPayment?.amount?.toLocaleString('en-IN') || ''} for ${receiptModalPayment?.tenantName || ''}`}
      />
    </div>
  );
};

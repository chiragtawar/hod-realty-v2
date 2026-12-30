import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Eye, Edit3, Users, AlertCircle, Calendar } from 'lucide-react';
import { Tenant, Property } from '@/owner/types';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { PropertySelectorStrip } from '@/owner/components/PropertySelectorStrip';
import { FloorFilterBar } from '@/owner/components/FloorFilterBar';
import { AddTenantModal } from '@/owner/components/AddTenantModal';
import { TenantDetailModal } from '@/owner/components/TenantDetailModal';
import { VacateTenantModal } from '@/owner/components/VacateTenantModal';
import { PaymentCalendarModal } from '@/owner/components/PaymentCalendarModal';

export const TenantsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('');
  const [selectedFloor, setSelectedFloor] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ACTIVE' | 'VACATED'>('ACTIVE');
  const [searchQuery, setSearchQuery] = useState('');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [detailTenantId, setDetailTenantId] = useState<string | null>(null);
  const [vacateTenantId, setVacateTenantId] = useState<string | null>(null);
  const [calendarTenantId, setCalendarTenantId] = useState<string | null>(null);

  const { data: properties = [] } = useQuery({
    queryKey: ['owner', 'properties'],
    queryFn: () => api.getProperties(),
  });

  useEffect(() => {
    if (!selectedPropertyId && properties.length > 0) {
      setSelectedPropertyId(properties[0].id);
    }
  }, [properties, selectedPropertyId]);

  const { data: allRooms = [] } = useQuery({
    queryKey: ['owner', 'rooms'],
    queryFn: () => api.getRooms(),
  });

  const {
    data: allTenants = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['owner', 'tenants'],
    queryFn: () => api.getTenants('ALL'),
  });

  const activeTenantsByProperty = useMemo(() => {
    const counts: Record<string, number> = {};
    allTenants.forEach((t) => {
      if (t.status === 'ACTIVE' || t.status === 'NOTICE') {
        counts[t.propertyId] = (counts[t.propertyId] || 0) + 1;
      }
    });
    return counts;
  }, [allTenants]);

  const selectedProperty: Property | undefined = useMemo(
    () => properties.find((p) => p.id === selectedPropertyId),
    [properties, selectedPropertyId]
  );

  const availableFloors = useMemo(() => {
    const set = new Set<string>();
    if (selectedProperty?.floorConfigs && selectedProperty.floorConfigs.length > 0) {
      selectedProperty.floorConfigs.forEach((fc) => {
        if (fc.floorName) set.add(fc.floorName);
      });
    }
    allRooms
      .filter((r) => !selectedPropertyId || r.propertyId === selectedPropertyId)
      .forEach((r) => {
        if (r.floor) set.add(r.floor);
      });
    return Array.from(set);
  }, [selectedProperty, allRooms, selectedPropertyId]);

  const handleSelectProperty = (propId: string) => {
    setSelectedPropertyId(propId);
    setSelectedFloor('ALL');
  };

  const filteredTenants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allTenants.filter((t) => {
      if (selectedPropertyId && t.propertyId !== selectedPropertyId) return false;
      if (selectedFloor !== 'ALL' && (t.floor || 'Ground Floor') !== selectedFloor) return false;

      if (statusFilter === 'ACTIVE') {
        if (t.status !== 'ACTIVE' && t.status !== 'NOTICE') return false;
      } else {
        if (t.status !== 'VACATED' && t.status !== 'INACTIVE') return false;
      }

      if (q) {
        const matchName = t.fullName.toLowerCase().includes(q);
        const matchPhone = (t.phone || '').toLowerCase().includes(q);
        const matchRoom = (t.roomNumber || '').toLowerCase().includes(q);
        if (!matchName && !matchPhone && !matchRoom) return false;
      }
      return true;
    });
  }, [allTenants, selectedPropertyId, selectedFloor, statusFilter, searchQuery]);

  const refreshData = () => {
    queryClient.invalidateQueries({ queryKey: ['owner', 'tenants'] });
    queryClient.invalidateQueries({ queryKey: ['owner', 'rooms'] });
    queryClient.invalidateQueries({ queryKey: ['owner', 'properties'] });
    queryClient.invalidateQueries({ queryKey: ['owner', 'dashboard'] });
  };

  const handleSaveTenant = async (data: Partial<Tenant>, existingId?: string) => {
    if (existingId) {
      await api.updateTenant(existingId, data);
    } else {
      await api.onboardTenant(data);
    }
    refreshData();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1c2b25]">Tenants</h1>
          <p className="text-sm text-[#5c7167]">
            Browse active and vacated tenants by property and floor
          </p>
        </div>
        <button
          onClick={() => {
            setEditingTenant(null);
            setIsAddModalOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          <span>Add Tenant</span>
        </button>
      </div>

      {/* Property Card Filters */}
      <PropertySelectorStrip
        properties={properties}
        selectedPropertyId={selectedPropertyId}
        onSelect={handleSelectProperty}
        variant="tenants"
        activeTenantsByProperty={activeTenantsByProperty}
      />

      {/* Floor Filters + Search & Status */}
      <div className="hod-card p-4 space-y-3">
        <FloorFilterBar
          floors={availableFloors}
          selectedFloor={selectedFloor}
          onSelectFloor={setSelectedFloor}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#e5ece8]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#5c7167] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by tenant name, mobile number, or room number..."
              className="hod-input pl-9 text-sm"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {(['ACTIVE', 'VACATED'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  statusFilter === status
                    ? 'bg-[#1c2b25] text-white'
                    : 'bg-gray-100 text-[#5c7167] hover:text-[#1c2b25]'
                }`}
              >
                {status === 'ACTIVE' ? 'Active' : 'Vacated'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center text-sm text-red-700">
          <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
          Failed to load tenants.
        </div>
      )}

      {/* Tenants Table (Desktop) + Compact Cards (Mobile) */}
      <div className="hod-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-[#5c7167]">Loading tenants...</div>
        ) : filteredTenants.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="w-10 h-10 text-[#5c7167]/50 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-[#1c2b25]">No tenants found</h3>
            <p className="text-xs text-[#5c7167] mt-1">
              {statusFilter === 'ACTIVE'
                ? 'No active tenants match the selected property, floor, or search query.'
                : 'No vacated tenant records found for this selection.'}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Compact Tenant Cards (< md) */}
            <div className="md:hidden divide-y divide-[#e5ece8]">
              {filteredTenants.map((tenant) => (
                <div key={tenant.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[#1c2b25] truncate">{tenant.fullName}</h3>
                      <p className="text-xs text-[#5c7167] mt-0.5">{tenant.phone}</p>
                    </div>
                    <span
                      className={`flex-shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        tenant.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-700'
                          : tenant.status === 'NOTICE'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {tenant.status}
                    </span>
                  </div>

                  <div className="text-xs text-[#5c7167]">
                    {tenant.propertyName} • <strong className="text-[#1c2b25]">Room {tenant.roomNumber}</strong> ({tenant.floor || 'Ground Floor'})
                  </div>

                  <div className="grid grid-cols-2 gap-2 bg-[#f7faf8] p-2.5 rounded-xl text-xs">
                    <div>
                      <p className="text-[10px] text-[#5c7167]">Monthly Rent</p>
                      <p className="font-bold text-[#1c2b25]">₹{tenant.monthlyRent.toLocaleString('en-IN')}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#5c7167]">Outstanding</p>
                      <p className={`font-bold ${tenant.outstandingBalance > 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                        ₹{tenant.outstandingBalance.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      onClick={() => setCalendarTenantId(tenant.id)}
                      className="btn-secondary text-xs py-2 px-3 min-h-[40px]"
                      title="Payment Calendar"
                    >
                      <Calendar className="w-4 h-4 mr-1 text-[var(--primary)]" />
                      Calendar
                    </button>
                    <button
                      onClick={() => setDetailTenantId(tenant.id)}
                      className="btn-secondary text-xs py-2 px-3 min-h-[40px]"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </button>
                    <button
                      onClick={() => {
                        setEditingTenant(tenant);
                        setIsAddModalOpen(true);
                      }}
                      className="btn-primary text-xs py-2 px-3 min-h-[40px]"
                    >
                      <Edit3 className="w-4 h-4 mr-1" />
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f7faf8] border-b border-[#e5ece8] text-[11px] font-semibold text-[#5c7167] uppercase tracking-wider">
                    <th className="px-4 py-3">Tenant Name</th>
                    <th className="px-4 py-3">Mobile Number</th>
                    <th className="px-4 py-3">Property Name</th>
                    <th className="px-4 py-3">Floor</th>
                    <th className="px-4 py-3">Room</th>
                    <th className="px-4 py-3 text-right">Monthly Rent</th>
                    <th className="px-4 py-3">Move-in Date</th>
                    <th className="px-4 py-3 text-right">Outstanding</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5ece8] text-sm">
                  {filteredTenants.map((tenant) => (
                    <tr key={tenant.id} className="hover:bg-[#f7faf8]/60 transition-colors">
                      <td className="px-4 py-3.5 font-semibold text-[#1c2b25]">{tenant.fullName}</td>
                      <td className="px-4 py-3.5 text-xs text-[#5c7167]">{tenant.phone}</td>
                      <td className="px-4 py-3.5 text-xs text-[#1c2b25]">{tenant.propertyName}</td>
                      <td className="px-4 py-3.5 text-xs text-[#5c7167]">{tenant.floor || 'Ground Floor'}</td>
                      <td className="px-4 py-3.5 font-medium text-[#1c2b25]">Room {tenant.roomNumber}</td>
                      <td className="px-4 py-3.5 text-right font-semibold text-[#1c2b25]">
                        ₹{tenant.monthlyRent.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#5c7167]">{tenant.startDate}</td>
                      <td className="px-4 py-3.5 text-right font-semibold">
                        <span className={tenant.outstandingBalance > 0 ? 'text-red-600' : 'text-emerald-700'}>
                          ₹{tenant.outstandingBalance.toLocaleString('en-IN')}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            tenant.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700'
                              : tenant.status === 'NOTICE'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {tenant.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => setCalendarTenantId(tenant.id)}
                            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors"
                            title="Payment Calendar"
                            aria-label={`Payment Calendar for ${tenant.fullName}`}
                          >
                            <Calendar className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDetailTenantId(tenant.id)}
                            className="p-2 rounded-lg text-[#5c7167] hover:text-[#165b33] hover:bg-[#165b33]/10 transition-colors"
                            title="View Tenant"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingTenant(tenant);
                              setIsAddModalOpen(true);
                            }}
                            className="p-2 rounded-lg text-[#5c7167] hover:text-[#165b33] hover:bg-[#165b33]/10 transition-colors"
                            title="Edit Tenant"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <AddTenantModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingTenant(null);
        }}
        properties={properties}
        rooms={allRooms}
        onSave={handleSaveTenant}
        defaultPropertyId={selectedPropertyId}
        defaultFloor={selectedFloor}
        editTenant={editingTenant}
      />

      {detailTenantId && (
        <TenantDetailModal
          isOpen={!!detailTenantId}
          tenantId={detailTenantId}
          onClose={() => setDetailTenantId(null)}
          onInitiateVacate={(tId) => {
            setVacateTenantId(tId);
            setDetailTenantId(null);
          }}
          onTenantUpdated={refreshData}
        />
      )}

      {vacateTenantId && (
        <VacateTenantModal
          isOpen={!!vacateTenantId}
          tenantId={vacateTenantId}
          onClose={() => setVacateTenantId(null)}
          onSuccess={refreshData}
        />
      )}

      <PaymentCalendarModal
        isOpen={!!calendarTenantId}
        onClose={() => setCalendarTenantId(null)}
        scope="TENANT"
        targetId={calendarTenantId}
        onPaymentRecorded={refreshData}
      />
    </div>
  );
};

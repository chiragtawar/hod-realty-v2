import React, { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Eye, Edit3, Building2, AlertCircle } from 'lucide-react';
import { Property } from '@/owner/types';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { AddPropertyModal } from '@/owner/components/AddPropertyModal';

export const PropertiesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    mode: 'create' | 'view' | 'edit';
    property: Property | null;
  }>({ isOpen: false, mode: 'create', property: null });

  const { data: properties = [], isLoading, error } = useQuery({
    queryKey: ['owner', 'properties'],
    queryFn: () => api.getProperties(),
  });

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return properties;
    return properties.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.propertyType.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q)
    );
  }, [properties, searchQuery]);

  const handleSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['owner', 'properties'] });
    queryClient.invalidateQueries({ queryKey: ['owner', 'rooms'] });
    queryClient.invalidateQueries({ queryKey: ['owner', 'dashboard'] });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1c2b25]">Properties</h1>
          <p className="text-sm text-[#5c7167]">
            Manage your properties, floor layouts, electricity tariffs, and maintenance charges
          </p>
        </div>
        <button
          onClick={() => setModalState({ isOpen: true, mode: 'create', property: null })}
          className="btn-primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          <span>Add Property</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="hod-card p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#5c7167] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by property name, type, or address..."
            className="hod-input pl-9 text-sm"
          />
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center text-sm text-red-700">
          <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
          Failed to load properties. Please try again.
        </div>
      )}

      {/* Table View (Desktop) + Card View (Mobile) */}
      <div className="hod-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-[#5c7167]">Loading properties...</div>
        ) : filteredProperties.length === 0 ? (
          <div className="p-10 text-center">
            <Building2 className="w-10 h-10 text-[#5c7167]/50 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-[#1c2b25]">No properties found</h3>
            <p className="text-xs text-[#5c7167] mt-1">
              {searchQuery ? 'Try adjusting your search query.' : 'Click "Add Property" to create your first property.'}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card List (< md) */}
            <div className="md:hidden divide-y divide-[#e5ece8]">
              {filteredProperties.map((prop) => {
                const totalRooms = prop.totalRooms || 0;
                const occupied = prop.occupiedRooms || 0;
                const vacant = prop.vacantRooms ?? Math.max(0, totalRooms - occupied);
                const totalFloors = prop.floorsCount || prop.floorConfigs?.length || 1;
                return (
                  <div key={prop.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-[#1c2b25] truncate">{prop.name}</h3>
                          {prop.address === 'Configuration Pending' && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                              Configuration Incomplete
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#5c7167] mt-0.5 line-clamp-2">{prop.address}</p>
                      </div>
                      <span className="flex-shrink-0 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#165b33]/10 text-[#165b33]">
                        {prop.propertyType.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center bg-[#f7faf8] p-2.5 rounded-xl text-xs">
                      <div>
                        <p className="text-[10px] text-[#5c7167]">Floors</p>
                        <p className="font-bold text-[#1c2b25]">{totalFloors}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#5c7167]">Rooms</p>
                        <p className="font-bold text-[#1c2b25]">{totalRooms}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#5c7167]">Occupied</p>
                        <p className="font-bold text-emerald-700">{occupied}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#5c7167]">Vacant</p>
                        <p className="font-bold text-amber-700">{vacant}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs text-[#5c7167]">
                        Electricity: <strong className="text-[#1c2b25]">₹{prop.electricityRatePerUnit}/kWh</strong>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setModalState({ isOpen: true, mode: 'view', property: prop })}
                          className="btn-secondary text-xs py-2 px-3 min-h-[40px]"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </button>
                        <button
                          onClick={() => setModalState({ isOpen: true, mode: 'edit', property: prop })}
                          className="btn-primary text-xs py-2 px-3 min-h-[40px]"
                        >
                          <Edit3 className="w-4 h-4 mr-1" />
                          Edit
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f7faf8] border-b border-[#e5ece8] text-[11px] font-semibold text-[#5c7167] uppercase tracking-wider">
                    <th className="px-4 py-3">Property Name</th>
                    <th className="px-4 py-3">Property Type</th>
                    <th className="px-4 py-3">Address</th>
                    <th className="px-4 py-3 text-right">Total Floors</th>
                    <th className="px-4 py-3 text-right">Total Rooms</th>
                    <th className="px-4 py-3 text-right">Occupied</th>
                    <th className="px-4 py-3 text-right">Vacant</th>
                    <th className="px-4 py-3 text-right">Electricity Price</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5ece8] text-sm">
                  {filteredProperties.map((prop) => {
                    const totalRooms = prop.totalRooms || 0;
                    const occupied = prop.occupiedRooms || 0;
                    const vacant = prop.vacantRooms ?? Math.max(0, totalRooms - occupied);
                    const totalFloors = prop.floorsCount || prop.floorConfigs?.length || 1;
                    return (
                      <tr key={prop.id} className="hover:bg-[#f7faf8]/60 transition-colors">
                        <td className="px-4 py-3.5 font-semibold text-[#1c2b25]">
                          <div className="flex items-center gap-2">
                            <span>{prop.name}</span>
                            {prop.address === 'Configuration Pending' && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                Incomplete
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#165b33]/10 text-[#165b33]">
                            {prop.propertyType.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#5c7167] max-w-xs truncate" title={prop.address}>
                          {prop.address}
                        </td>
                        <td className="px-4 py-3.5 text-right font-medium text-[#1c2b25]">{totalFloors}</td>
                        <td className="px-4 py-3.5 text-right font-medium text-[#1c2b25]">{totalRooms}</td>
                        <td className="px-4 py-3.5 text-right font-semibold text-emerald-700">{occupied}</td>
                        <td className="px-4 py-3.5 text-right font-semibold text-amber-700">{vacant}</td>
                        <td className="px-4 py-3.5 text-right font-medium text-[#1c2b25]">
                          ₹{prop.electricityRatePerUnit.toLocaleString('en-IN')}/kWh
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => setModalState({ isOpen: true, mode: 'view', property: prop })}
                              className="p-2 rounded-lg text-[#5c7167] hover:text-[#165b33] hover:bg-[#165b33]/10 transition-colors"
                              title="View Property"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setModalState({ isOpen: true, mode: 'edit', property: prop })}
                              className="p-2 rounded-lg text-[#5c7167] hover:text-[#165b33] hover:bg-[#165b33]/10 transition-colors"
                              title="Edit Property"
                            >
                              <Edit3 className="w-4 h-4" />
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

      {/* Add / View / Edit Modal */}
      <AddPropertyModal
        isOpen={modalState.isOpen}
        mode={modalState.mode}
        initialProperty={modalState.property}
        onClose={() => setModalState((s) => ({ ...s, isOpen: false }))}
        onSuccess={handleSuccess}
      />
    </div>
  );
};

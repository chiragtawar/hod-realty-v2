import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Zap, User, BedDouble, ArrowRight, AlertCircle, Calendar } from 'lucide-react';
import { Room, Property } from '@/owner/types';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { PropertySelectorStrip } from '@/owner/components/PropertySelectorStrip';
import { FloorFilterBar } from '@/owner/components/FloorFilterBar';
import { AddRoomModal } from '@/owner/components/AddRoomModal';
import { RoomDetailModal } from '@/owner/components/RoomDetailModal';
import { PaymentCalendarModal } from '@/owner/components/PaymentCalendarModal';

export const RoomsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('');
  const [selectedFloor, setSelectedFloor] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OCCUPIED' | 'VACANT'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [detailRoomId, setDetailRoomId] = useState<string | null>(null);
  const [calendarRoomId, setCalendarRoomId] = useState<string | null>(null);

  const { data: properties = [], isLoading: propsLoading } = useQuery({
    queryKey: ['owner', 'properties'],
    queryFn: () => api.getProperties(),
  });

  useEffect(() => {
    if (!selectedPropertyId && properties.length > 0) {
      setSelectedPropertyId(properties[0].id);
    }
  }, [properties, selectedPropertyId]);

  const {
    data: rooms = [],
    isLoading: roomsLoading,
    error: roomsError,
  } = useQuery({
    queryKey: ['owner', 'rooms', selectedPropertyId],
    queryFn: () => api.getRooms(selectedPropertyId || undefined),
    enabled: properties.length === 0 || !!selectedPropertyId,
  });

  const selectedProperty: Property | undefined = useMemo(
    () => properties.find((p) => p.id === selectedPropertyId),
    [properties, selectedPropertyId]
  );

  // Dynamic floors for selected property
  const availableFloors = useMemo(() => {
    const set = new Set<string>();
    if (selectedProperty?.floorConfigs && selectedProperty.floorConfigs.length > 0) {
      selectedProperty.floorConfigs.forEach((fc) => {
        if (fc.floorName) set.add(fc.floorName);
      });
    }
    rooms.forEach((r) => {
      if (r.floor) set.add(r.floor);
    });
    return Array.from(set);
  }, [selectedProperty, rooms]);

  const handleSelectProperty = (propId: string) => {
    setSelectedPropertyId(propId);
    setSelectedFloor('ALL');
  };

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rooms.filter((r) => {
      if (selectedFloor !== 'ALL' && (r.floor || 'Ground Floor') !== selectedFloor) return false;
      if (statusFilter === 'OCCUPIED' && !r.occupied) return false;
      if (statusFilter === 'VACANT' && r.occupied) return false;
      if (q) {
        const matchNum = r.roomNumber.toLowerCase().includes(q);
        const matchTenant = (r.currentTenantName || '').toLowerCase().includes(q);
        if (!matchNum && !matchTenant) return false;
      }
      return true;
    });
  }, [rooms, selectedFloor, statusFilter, searchQuery]);

  const handleAddRoom = async (newRoom: Partial<Room>) => {
    await api.createRoom(newRoom);
    queryClient.invalidateQueries({ queryKey: ['owner', 'rooms'] });
    queryClient.invalidateQueries({ queryKey: ['owner', 'properties'] });
    queryClient.invalidateQueries({ queryKey: ['owner', 'dashboard'] });
  };

  const handleRoomUpdated = () => {
    queryClient.invalidateQueries({ queryKey: ['owner', 'rooms'] });
    queryClient.invalidateQueries({ queryKey: ['owner', 'properties'] });
    queryClient.invalidateQueries({ queryKey: ['owner', 'dashboard'] });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1c2b25]">Rooms</h1>
          <p className="text-sm text-[#5c7167]">
            Browse rooms by property and floor, manage rent configurations, and track meter readings
          </p>
        </div>
        <button onClick={() => setIsAddRoomOpen(true)} className="btn-primary">
          <Plus className="w-4 h-4 mr-2" />
          <span>Add Room</span>
        </button>
      </div>

      {/* Property Card Filters */}
      <PropertySelectorStrip
        properties={properties}
        selectedPropertyId={selectedPropertyId}
        onSelect={handleSelectProperty}
        variant="rooms"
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
              placeholder="Search by room number or tenant name..."
              className="hod-input pl-9 text-sm"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {(['ALL', 'OCCUPIED', 'VACANT'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  statusFilter === status
                    ? 'bg-[#1c2b25] text-white'
                    : 'bg-gray-100 text-[#5c7167] hover:text-[#1c2b25]'
                }`}
              >
                {status === 'ALL' ? 'All' : status === 'OCCUPIED' ? 'Occupied' : 'Vacant'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {roomsError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center text-sm text-red-700">
          <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
          Failed to load rooms.
        </div>
      )}

      {/* Room Cards Grid */}
      {propsLoading || roomsLoading ? (
        <div className="hod-card p-8 text-center text-sm text-[#5c7167]">Loading rooms...</div>
      ) : filteredRooms.length === 0 ? (
        <div className="hod-card p-10 text-center">
          <BedDouble className="w-10 h-10 text-[#5c7167]/50 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-[#1c2b25]">No rooms match your filters</h3>
          <p className="text-xs text-[#5c7167] mt-1">
            Try changing the floor, status, or search filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredRooms.map((room) => {
            const applicableRent = room.applicableRent ?? room.monthlyRent;
            return (
              <div
                key={room.id}
                className={`hod-card p-4 flex flex-col justify-between border-l-4 ${
                  room.occupied ? 'border-l-[#165b33]' : 'border-l-amber-400'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-[#1c2b25]">Room {room.roomNumber}</h3>
                      <p className="text-xs text-[#5c7167]">{room.floor || 'Ground Floor'}</p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        room.occupied
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {room.occupied ? 'Occupied' : 'Vacant'}
                    </span>
                  </div>

                  {room.occupied && room.currentTenantName && (
                    <div className="flex items-center text-xs text-[#1c2b25] bg-[#f7faf8] px-2.5 py-2 rounded-lg">
                      <User className="w-3.5 h-3.5 mr-1.5 text-[#165b33] flex-shrink-0" />
                      <span className="font-medium truncate">{room.currentTenantName}</span>
                    </div>
                  )}

                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#5c7167]">Base Rent</span>
                      <span className="font-semibold text-[#1c2b25]">
                        ₹{room.monthlyRent.toLocaleString('en-IN')}
                      </span>
                    </div>
                    {room.occupied && (
                      <div className="flex justify-between">
                        <span className="text-[#5c7167]">Applicable Rent</span>
                        <span className="font-bold text-[#165b33]">
                          ₹{applicableRent.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-[#5c7167] flex items-center">
                        <Zap className="w-3 h-3 mr-1 text-amber-500" />
                        Latest Meter
                      </span>
                      <span className="font-medium text-[#1c2b25]">
                        {room.latestMeterReading !== undefined && room.latestMeterReading !== null
                          ? `${room.latestMeterReading} kWh`
                          : 'No reading'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailRoomId(room.id)}
                    className="flex-1 py-2 px-3 rounded-xl border border-[#e5ece8] text-xs font-semibold text-[#165b33] hover:bg-[#165b33] hover:text-white transition-colors flex items-center justify-center"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalendarRoomId(room.id)}
                    title="Payment Calendar"
                    aria-label={`Payment Calendar for Room ${room.roomNumber}`}
                    className="w-10 h-10 rounded-xl border border-[var(--border-color)] bg-[var(--surface-background)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors flex items-center justify-center flex-shrink-0"
                  >
                    <Calendar className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AddRoomModal
        isOpen={isAddRoomOpen}
        onClose={() => setIsAddRoomOpen(false)}
        onSave={handleAddRoom}
        properties={properties}
      />

      {detailRoomId && (
        <RoomDetailModal
          isOpen={!!detailRoomId}
          roomId={detailRoomId}
          onClose={() => setDetailRoomId(null)}
          onUpdated={handleRoomUpdated}
        />
      )}

      <PaymentCalendarModal
        isOpen={!!calendarRoomId}
        onClose={() => setCalendarRoomId(null)}
        scope="ROOM"
        targetId={calendarRoomId}
        onPaymentRecorded={handleRoomUpdated}
      />
    </div>
  );
};

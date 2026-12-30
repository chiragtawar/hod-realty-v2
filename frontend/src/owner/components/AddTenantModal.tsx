import React, { useState, useEffect, useMemo } from 'react';
import { X, UserPlus, Edit3 } from 'lucide-react';
import { Tenant, Property, Room } from '@/owner/types';

interface AddTenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  properties: Property[];
  rooms: Room[];
  onSave: (tenant: Partial<Tenant>, existingId?: string) => void;
  defaultPropertyId?: string;
  defaultFloor?: string;
  editTenant?: Tenant | null;
}

export const AddTenantModal: React.FC<AddTenantModalProps> = ({
  isOpen,
  onClose,
  properties,
  rooms,
  onSave,
  defaultPropertyId,
  defaultFloor,
  editTenant = null,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [selectedFloor, setSelectedFloor] = useState('ALL');
  const [roomId, setRoomId] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [rent, setRent] = useState(8500);
  const [deposit, setDeposit] = useState(17000);

  useEffect(() => {
    if (!isOpen) return;
    if (editTenant) {
      setFullName(editTenant.fullName || '');
      setPhone(editTenant.phone || '');
      setEmail(editTenant.email || '');
      setPropertyId(editTenant.propertyId || '');
      setSelectedFloor(editTenant.floor || 'ALL');
      setRoomId(editTenant.roomId || '');
      setStartDate(editTenant.startDate || new Date().toISOString().split('T')[0]);
      setRent(editTenant.monthlyRent || 8500);
      setDeposit(editTenant.securityDeposit || 17000);
    } else {
      setFullName('');
      setPhone('');
      setEmail('');
      setPropertyId(defaultPropertyId || properties[0]?.id || '');
      setSelectedFloor(defaultFloor && defaultFloor !== 'ALL' ? defaultFloor : 'ALL');
      setRoomId('');
      setStartDate(new Date().toISOString().split('T')[0]);
      setRent(8500);
      setDeposit(17000);
    }
  }, [isOpen, editTenant, defaultPropertyId, defaultFloor, properties]);

  const activePropId = propertyId || properties[0]?.id || '';

  const floorsForProperty = useMemo(() => {
    const set = new Set<string>();
    rooms
      .filter((r) => r.propertyId === activePropId && !r.archived)
      .forEach((r) => {
        if (r.floor) set.add(r.floor);
      });
    return Array.from(set);
  }, [rooms, activePropId]);

  const availableRooms = useMemo(() => {
    return rooms.filter((r) => {
      if (r.propertyId !== activePropId || r.archived) return false;
      if (selectedFloor !== 'ALL' && (r.floor || 'Ground Floor') !== selectedFloor) return false;
      if (editTenant && r.id === editTenant.roomId) return true;
      return !r.occupied;
    });
  }, [rooms, activePropId, selectedFloor, editTenant]);

  useEffect(() => {
    if (!editTenant && availableRooms.length > 0) {
      const currentValid = availableRooms.some((r) => r.id === roomId);
      if (!currentValid) {
        setRoomId(availableRooms[0].id);
        setRent(availableRooms[0].monthlyRent || 8500);
      }
    }
  }, [availableRooms, roomId, editTenant]);

  if (!isOpen) return null;

  const handleRoomChange = (newRoomId: string) => {
    setRoomId(newRoomId);
    const chosen = rooms.find((r) => r.id === newRoomId);
    if (chosen && !editTenant) {
      setRent(chosen.monthlyRent || 8500);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenRoom = rooms.find((r) => r.id === (roomId || availableRooms[0]?.id));
    if (!chosenRoom && !editTenant) {
      alert('Please select an available room');
      return;
    }

    onSave(
      {
        fullName,
        phone,
        email,
        propertyId: activePropId,
        roomId: chosenRoom ? chosenRoom.id : editTenant?.roomId,
        roomNumber: chosenRoom ? chosenRoom.roomNumber : editTenant?.roomNumber,
        floor: chosenRoom ? chosenRoom.floor : editTenant?.floor,
        startDate,
        monthlyRent: rent,
        securityDeposit: deposit,
      },
      editTenant?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-[#e5ece8] relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#5c7167] hover:text-[#1c2b25] p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2 text-[#165b33] mb-4">
          {editTenant ? <Edit3 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
          <h2 className="text-lg font-bold text-[#1c2b25]">
            {editTenant ? `Edit Tenant: ${editTenant.fullName}` : 'Onboard New Tenant'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5c7167] mb-1">Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Aarav Sharma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="hod-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5c7167] mb-1">Mobile Phone *</label>
              <input
                type="tel"
                required
                placeholder="e.g. +91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="hod-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5c7167] mb-1">Email (Optional)</label>
            <input
              type="email"
              placeholder="tenant@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="hod-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5c7167] mb-1">Property</label>
              <select
                disabled={!!editTenant}
                value={activePropId}
                onChange={(e) => {
                  setPropertyId(e.target.value);
                  setSelectedFloor('ALL');
                  setRoomId('');
                }}
                className="hod-input disabled:bg-gray-50"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5c7167] mb-1">Floor</label>
              <select
                disabled={!!editTenant}
                value={selectedFloor}
                onChange={(e) => {
                  setSelectedFloor(e.target.value);
                  setRoomId('');
                }}
                className="hod-input disabled:bg-gray-50"
              >
                <option value="ALL">All Floors</option>
                {floorsForProperty.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5c7167] mb-1">Room</label>
              <select
                disabled={!!editTenant}
                value={roomId}
                onChange={(e) => handleRoomChange(e.target.value)}
                className="hod-input disabled:bg-gray-50"
              >
                {availableRooms.length === 0 ? (
                  <option value="">No vacant rooms</option>
                ) : (
                  availableRooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      Room {r.roomNumber} (₹{r.monthlyRent})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5c7167] mb-1">Move-in Date</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="hod-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5c7167] mb-1">Monthly Rent (₹)</label>
              <input
                type="number"
                required
                min="500"
                value={rent}
                onChange={(e) => setRent(Number(e.target.value))}
                className="hod-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5c7167] mb-1">Security Deposit (₹)</label>
              <input
                type="number"
                required
                min="0"
                value={deposit}
                onChange={(e) => setDeposit(Number(e.target.value))}
                className="hod-input"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end space-x-3">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editTenant ? 'Save Changes' : 'Onboard Tenant'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

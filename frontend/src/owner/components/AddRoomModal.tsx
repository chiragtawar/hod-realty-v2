import React, { useState } from 'react';
import { X, DoorClosed } from 'lucide-react';
import { Room, Property } from '@/owner/types';

interface AddRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  properties: Property[];
  onSave: (room: Partial<Room>) => void;
}

export const AddRoomModal: React.FC<AddRoomModalProps> = ({ isOpen, onClose, properties, onSave }) => {
  const [propertyId, setPropertyId] = useState(properties[0]?.id || '');
  const [roomNumber, setRoomNumber] = useState('');
  const [floor, setFloor] = useState('1st Floor');
  const [roomType, setRoomType] = useState<Room['roomType']>('SINGLE');
  const [rent, setRent] = useState(8500);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      propertyId: propertyId || properties[0]?.id,
      roomNumber,
      floor,
      roomType,
      monthlyRent: rent,
    });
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
          <DoorClosed className="w-5 h-5" />
          <h2 className="text-lg font-bold text-[#1c2b25]">Add Room or Unit</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5c7167] mb-1">Select Property</label>
            <select
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              className="hod-input"
              required
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.propertyType})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5c7167] mb-1">Room / Bed Number</label>
              <input
                type="text"
                required
                placeholder="e.g. 105, 201-A, B-02"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="hod-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5c7167] mb-1">Floor</label>
              <input
                type="text"
                placeholder="e.g. 1st Floor, Ground Floor"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="hod-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5c7167] mb-1">Room Type</label>
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value as any)}
                className="hod-input"
              >
                <option value="SINGLE">Single Sharing / Bed</option>
                <option value="DOUBLE">Double Sharing</option>
                <option value="TRIPLE">Triple Sharing</option>
                <option value="STUDIO">Studio Flat</option>
                <option value="1BHK">1 BHK Apartment</option>
                <option value="2BHK">2 BHK Apartment</option>
                <option value="3BHK">3 BHK Apartment</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5c7167] mb-1">Monthly Tariff (₹)</label>
              <input
                type="number"
                min="500"
                required
                value={rent}
                onChange={(e) => setRent(Number(e.target.value))}
                className="hod-input"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#e5ece8] flex justify-end gap-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add Room
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

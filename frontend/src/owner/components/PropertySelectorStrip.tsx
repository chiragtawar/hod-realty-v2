import React from 'react';
import { Building2 } from 'lucide-react';
import { Property } from '@/owner/types';

interface PropertySelectorStripProps {
  properties: Property[];
  selectedPropertyId: string;
  onSelect: (propertyId: string) => void;
  variant?: 'rooms' | 'tenants';
  activeTenantsByProperty?: Record<string, number>;
}

export const PropertySelectorStrip: React.FC<PropertySelectorStripProps> = ({
  properties,
  selectedPropertyId,
  onSelect,
  variant = 'rooms',
  activeTenantsByProperty = {},
}) => {
  if (properties.length === 0) return null;

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
      {properties.map((prop) => {
        const isSelected = prop.id === selectedPropertyId;
        const totalRooms = prop.totalRooms || 0;
        const occupied = prop.occupiedRooms || 0;
        const vacant = prop.vacantRooms ?? Math.max(0, totalRooms - occupied);
        const activeTenants = activeTenantsByProperty[prop.id] ?? occupied;

        return (
          <button
            key={prop.id}
            type="button"
            onClick={() => onSelect(prop.id)}
            className={`min-w-[230px] max-w-[270px] flex-shrink-0 text-left p-4 rounded-2xl border transition-all ${
              isSelected
                ? 'bg-hod-primary text-white border-hod-primary shadow-md'
                : 'bg-white text-[#1c2b25] border-[#e5ece8] hover:border-hod-primary/50'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-sm truncate">{prop.name}</p>
                <span
                  className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-[#165b33]/10 text-[#165b33]'
                  }`}
                >
                  {prop.propertyType.replace('_', ' ')}
                </span>
              </div>
              <Building2
                className={`w-4 h-4 flex-shrink-0 ${isSelected ? 'text-white/80' : 'text-[#5c7167]'}`}
              />
            </div>

            <div
              className={`mt-3 pt-2.5 border-t grid grid-cols-3 gap-2 text-center ${
                isSelected ? 'border-white/20' : 'border-[#e5ece8]'
              }`}
            >
              {variant === 'tenants' ? (
                <div>
                  <p className={`text-[10px] ${isSelected ? 'text-white/75' : 'text-[#5c7167]'}`}>Tenants</p>
                  <p className="text-sm font-bold">{activeTenants}</p>
                </div>
              ) : (
                <div>
                  <p className={`text-[10px] ${isSelected ? 'text-white/75' : 'text-[#5c7167]'}`}>Total</p>
                  <p className="text-sm font-bold">{totalRooms}</p>
                </div>
              )}
              <div>
                <p className={`text-[10px] ${isSelected ? 'text-white/75' : 'text-[#5c7167]'}`}>Occupied</p>
                <p className="text-sm font-bold">{occupied}</p>
              </div>
              <div>
                <p className={`text-[10px] ${isSelected ? 'text-white/75' : 'text-[#5c7167]'}`}>Vacant</p>
                <p className="text-sm font-bold">{vacant}</p>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};

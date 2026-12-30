import React from 'react';

interface FloorFilterBarProps {
  floors: string[];
  selectedFloor: string;
  onSelectFloor: (floor: string) => void;
}

export const FloorFilterBar: React.FC<FloorFilterBarProps> = ({
  floors,
  selectedFloor,
  onSelectFloor,
}) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 flex-nowrap">
      <button
        type="button"
        onClick={() => onSelectFloor('ALL')}
        className={`flex-shrink-0 min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
          selectedFloor === 'ALL'
            ? 'bg-hod-primary text-white'
            : 'bg-white border border-[#e5ece8] text-[#5c7167] hover:text-[#1c2b25]'
        }`}
      >
        All Floors
      </button>
      {floors.map((floor) => (
        <button
          key={floor}
          type="button"
          onClick={() => onSelectFloor(floor)}
          className={`flex-shrink-0 min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            selectedFloor === floor
              ? 'bg-hod-primary text-white'
              : 'bg-white border border-[#e5ece8] text-[#5c7167] hover:text-[#1c2b25]'
          }`}
        >
          {floor}
        </button>
      ))}
    </div>
  );
};

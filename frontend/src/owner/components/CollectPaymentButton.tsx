import React from 'react';
import { IndianRupee } from 'lucide-react';

interface CollectPaymentButtonProps {
  onClick: () => void;
  variant?: 'mobile-center' | 'sidebar' | 'header';
  collapsed?: boolean;
}

export const CollectPaymentButton: React.FC<CollectPaymentButtonProps> = ({
  onClick,
  variant = 'sidebar',
  collapsed = false,
}) => {
  if (variant === 'mobile-center') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label="Collect Payment"
        className="flex flex-col items-center justify-end -mt-5 px-2 pb-1 focus:outline-none group"
      >
        <div className="w-14 h-14 rounded-full bg-hod-primary text-white flex items-center justify-center shadow-lg border-4 border-white transition-colors">
          <IndianRupee className="w-6 h-6 stroke-[2.5]" />
        </div>
        <span className="text-[11px] font-bold text-hod-primary mt-0.5 leading-none">
          Collect
        </span>
      </button>
    );
  }

  if (variant === 'header') {
    return (
      <button
        type="button"
        onClick={onClick}
        className="btn-primary gap-1.5 text-sm shadow-sm"
      >
        <IndianRupee className="w-4 h-4 stroke-[2.5]" />
        <span>Collect Payment</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      title="Collect Payment"
      className={`w-full flex items-center justify-center min-h-[46px] bg-hod-primary text-white font-semibold rounded-xl shadow-sm transition-colors ${
        collapsed ? 'px-2' : 'px-4 gap-2'
      }`}
    >
      <IndianRupee className="w-5 h-5 stroke-[2.5] flex-shrink-0" />
      {!collapsed && <span className="text-sm">Collect Payment</span>}
    </button>
  );
};

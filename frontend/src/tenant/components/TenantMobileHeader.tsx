import React from 'react';
import { Bell, Menu, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TenantMobileHeaderProps {
  propertyName: string;
  propertyLogoData?: string;
  onOpenMenu: () => void;
}

export const TenantMobileHeader: React.FC<TenantMobileHeaderProps> = ({
  propertyName,
  propertyLogoData,
  onOpenMenu,
}) => {
  return (
    <header className="lg:hidden sticky top-0 z-30 bg-[var(--header-background)] border-b border-[var(--border-color)] pt-safe">
      <div className="h-14 px-3 flex items-center justify-between gap-2">
        <Link to="/tenant" className="flex items-center gap-2.5 min-w-0">
          {propertyLogoData ? (
            <img
              src={propertyLogoData}
              alt={propertyName}
              className="w-9 h-9 rounded-xl object-cover border border-[#e5ece8] flex-shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-hod-primary text-white flex items-center justify-center flex-shrink-0">
              <Home className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#5c7167] leading-none">Tenant Portal</p>
            <h1 className="text-base font-bold text-[#1c2b25] truncate leading-tight mt-0.5">
              {propertyName || 'HOD Realty'}
            </h1>
          </div>
        </Link>

        <div className="flex items-center gap-1 flex-shrink-0">
          <Link
            to="/tenant/notifications"
            aria-label="Notifications"
            className="w-11 h-11 rounded-xl flex items-center justify-center text-[#5c7167] hover:bg-[#f7faf8]"
          >
            <Bell className="w-5 h-5" />
          </Link>
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open Menu"
            className="w-11 h-11 rounded-xl flex items-center justify-center text-[#1c2b25] hover:bg-[#f7faf8]"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>
    </header>
  );
};

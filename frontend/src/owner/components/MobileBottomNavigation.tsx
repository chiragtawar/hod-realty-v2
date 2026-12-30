import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Building2, DoorClosed, Users } from 'lucide-react';
import { CollectPaymentButton } from './CollectPaymentButton';

interface MobileBottomNavigationProps {
  onCollectClick: () => void;
}

export const MobileBottomNavigation: React.FC<MobileBottomNavigationProps> = ({
  onCollectClick,
}) => {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/owner') return location.pathname === '/owner';
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const navLinkClass = (active: boolean) =>
    `flex flex-col items-center justify-center min-h-[52px] flex-1 py-1 px-1 transition-colors ${
      active ? 'text-hod-primary font-bold' : 'text-[#5c7167] font-medium hover:text-[#1c2b25]'
    }`;

  return (
    <nav
      aria-label="Mobile Primary Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--navigation-background)] border-t border-[var(--border-color)] pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.06)]"
    >
      <div className="flex items-end justify-around max-w-2xl mx-auto px-1 h-16">
        <NavLink to="/owner" end className={navLinkClass(isActive('/owner'))}>
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span className="text-[11px] leading-tight">Dashboard</span>
        </NavLink>

        <NavLink to="/owner/properties" className={navLinkClass(isActive('/owner/properties'))}>
          <Building2 className="w-5 h-5 mb-0.5" />
          <span className="text-[11px] leading-tight">Properties</span>
        </NavLink>

        <div className="flex-1 flex justify-center">
          <CollectPaymentButton variant="mobile-center" onClick={onCollectClick} />
        </div>

        <NavLink to="/owner/rooms" className={navLinkClass(isActive('/owner/rooms'))}>
          <DoorClosed className="w-5 h-5 mb-0.5" />
          <span className="text-[11px] leading-tight">Rooms</span>
        </NavLink>

        <NavLink to="/owner/tenants" className={navLinkClass(isActive('/owner/tenants'))}>
          <Users className="w-5 h-5 mb-0.5" />
          <span className="text-[11px] leading-tight">Tenants</span>
        </NavLink>
      </div>
    </nav>
  );
};

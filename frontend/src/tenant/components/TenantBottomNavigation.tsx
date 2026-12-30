import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Home, ReceiptText, IndianRupee, Zap, User } from 'lucide-react';

export const TenantBottomNavigation: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => {
    if (path === '/tenant') return location.pathname === '/tenant';
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const navClass = (active: boolean) =>
    `flex flex-col items-center justify-center min-h-[52px] flex-1 py-1 px-1 transition-colors ${
      active ? 'text-hod-primary font-bold' : 'text-[#5c7167] font-medium hover:text-[#1c2b25]'
    }`;

  return (
    <nav
      aria-label="Tenant Mobile Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--navigation-background)] border-t border-[var(--border-color)] pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.06)]"
    >
      <div className="flex items-end justify-around max-w-2xl mx-auto px-1 h-16">
        <NavLink to="/tenant" end className={navClass(isActive('/tenant'))}>
          <Home className="w-5 h-5 mb-0.5" />
          <span className="text-[11px] leading-tight">Home</span>
        </NavLink>

        <NavLink to="/tenant/dues" className={navClass(isActive('/tenant/dues'))}>
          <ReceiptText className="w-5 h-5 mb-0.5" />
          <span className="text-[11px] leading-tight">Dues</span>
        </NavLink>

        <div className="flex-1 flex justify-center">
          <button
            type="button"
            onClick={() => navigate('/tenant/dues')}
            aria-label="Pay Dues"
            className="flex flex-col items-center justify-end -mt-5 px-2 pb-1 focus:outline-none"
          >
            <div className="w-14 h-14 rounded-full bg-hod-primary text-white flex items-center justify-center shadow-lg border-4 border-white">
              <IndianRupee className="w-6 h-6 stroke-[2.5]" />
            </div>
            <span className="text-[11px] font-bold text-hod-primary mt-0.5 leading-none">
              Pay
            </span>
          </button>
        </div>

        <NavLink to="/tenant/electricity" className={navClass(isActive('/tenant/electricity'))}>
          <Zap className="w-5 h-5 mb-0.5" />
          <span className="text-[11px] leading-tight">Electricity</span>
        </NavLink>

        <NavLink to="/tenant/profile" className={navClass(isActive('/tenant/profile'))}>
          <User className="w-5 h-5 mb-0.5" />
          <span className="text-[11px] leading-tight">Profile</span>
        </NavLink>
      </div>
    </nav>
  );
};

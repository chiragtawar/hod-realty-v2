import React, { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  X,
  WalletCards,
  FileText,
  Zap,
  TrendingDown,
  BarChart3,
  UserCheck,
  Settings,
  Sparkles,
  User,
  LogOut,
  ArrowLeftRight,
} from 'lucide-react';
import { BrandHeader } from '@/shared/components/BrandHeader';

interface MobileMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: { fullName: string; email: string; role: string };
  onRoleSwitch: () => void;
  onLogout: () => void;
}

const secondaryItems = [
  { name: 'Collections History', path: '/owner/collections', icon: WalletCards },
  { name: 'Bills', path: '/owner/bills', icon: FileText },
  { name: 'Meter Readings', path: '/owner/meter-readings', icon: Zap },
  { name: 'Expenses', path: '/owner/expenses', icon: TrendingDown },
  { name: 'Reports', path: '/owner/reports', icon: BarChart3 },
  { name: 'Team', path: '/owner/team', icon: UserCheck },
  { name: 'Settings', path: '/owner/settings', icon: Settings },
  { name: 'Subscription', path: '/owner/subscription', icon: Sparkles },
  { name: 'Profile', path: '/owner/settings?tab=profile', icon: User },
];

export const MobileMenuDrawer: React.FC<MobileMenuDrawerProps> = ({
  isOpen,
  onClose,
  currentUser,
  onRoleSwitch,
  onLogout,
}) => {
  const location = useLocation();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const initials = currentUser.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative w-80 max-w-[85vw] bg-white h-full flex flex-col z-10 shadow-2xl">
        <div className="p-4 border-b border-[#e5ece8] flex items-center justify-between">
          <BrandHeader subtitle="Owner Menu" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Menu"
            className="w-11 h-11 rounded-xl flex items-center justify-center text-[#5c7167] hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Info */}
        <div className="p-4 bg-[#f7faf8] border-b border-[#e5ece8] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#165b33] text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1c2b25] truncate">{currentUser.fullName}</p>
              <p className="text-xs text-[#5c7167] truncate">{currentUser.email}</p>
            </div>
          </div>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#e5ece8] text-[#1c2b25]">
            {currentUser.role}
          </span>
        </div>

        {/* Secondary Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {secondaryItems.map((item) => {
            const Icon = item.icon;
            const basePath = item.path.split('?')[0];
            const active = location.pathname === basePath && !item.path.includes('?');
            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={onClose}
                className={`flex items-center min-h-[46px] px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#e8f4ec] text-[#165b33] font-semibold'
                    : 'text-[#1c2b25] hover:bg-[#f7faf8]'
                }`}
              >
                <Icon className={`w-5 h-5 mr-3 ${active ? 'text-[#165b33]' : 'text-[#5c7167]'}`} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="p-3 border-t border-[#e5ece8] space-y-2 pb-safe">
          <button
            type="button"
            onClick={() => {
              onClose();
              onRoleSwitch();
            }}
            className="w-full btn-secondary justify-start gap-2.5 text-sm"
          >
            <ArrowLeftRight className="w-4 h-4 text-[#165b33]" />
            <span>Switch to Tenant View</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-sm font-semibold flex items-center gap-2.5"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </div>
  );
};

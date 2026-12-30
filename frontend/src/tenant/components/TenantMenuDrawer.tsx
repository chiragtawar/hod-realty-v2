import React, { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  X,
  History,
  MessageSquareWarning,
  ShieldCheck,
  Bell,
  Settings,
  LogOut,
  Home,
} from 'lucide-react';

interface TenantMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  tenantName: string;
  propertyName: string;
  roomLabel: string;
  onLogout: () => void;
}

const secondaryItems = [
  { name: 'Payment History', path: '/tenant/history', icon: History },
  { name: 'Complaints', path: '/tenant/complaints', icon: MessageSquareWarning },
  { name: 'Security Deposit', path: '/tenant/deposit', icon: ShieldCheck },
  { name: 'Notifications', path: '/tenant/notifications', icon: Bell },
  { name: 'Settings & Appearance', path: '/tenant/profile', icon: Settings },
];

export const TenantMenuDrawer: React.FC<TenantMenuDrawerProps> = ({
  isOpen,
  onClose,
  tenantName,
  propertyName,
  roomLabel,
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

  return (
    <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/45 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <aside className="relative w-80 max-w-[85vw] bg-white h-full flex flex-col z-10 shadow-2xl">
        <div className="p-4 border-b border-[#e5ece8] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-hod-primary text-white flex items-center justify-center flex-shrink-0">
              <Home className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1c2b25] truncate">{propertyName}</p>
              <p className="text-xs text-[#5c7167] truncate">{roomLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Menu"
            className="w-11 h-11 rounded-xl flex items-center justify-center text-[#5c7167] hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-[#f7faf8] border-b border-[#e5ece8]">
          <p className="text-sm font-bold text-[#1c2b25]">{tenantName}</p>
          <p className="text-xs text-[#5c7167]">Resident Account</p>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {secondaryItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`flex items-center min-h-[46px] px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active ? 'bg-hod-soft font-semibold' : 'text-[#1c2b25] hover:bg-[#f7faf8]'
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#e5ece8] pb-safe">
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

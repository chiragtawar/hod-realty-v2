import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  ReceiptText,
  History,
  Zap,
  MessageSquareWarning,
  ShieldCheck,
  Bell,
  User,
  IndianRupee,
  LogOut,
} from 'lucide-react';

interface TenantDesktopSidebarProps {
  propertyName: string;
  propertyLogoData?: string;
  tenantName: string;
  roomLabel: string;
  onLogout: () => void;
}

const navItems = [
  { name: 'Home', path: '/tenant', icon: Home },
  { name: 'Dues & Pay', path: '/tenant/dues', icon: ReceiptText },
  { name: 'Payment History', path: '/tenant/history', icon: History },
  { name: 'Electricity', path: '/tenant/electricity', icon: Zap },
  { name: 'Complaints', path: '/tenant/complaints', icon: MessageSquareWarning },
  { name: 'Security Deposit', path: '/tenant/deposit', icon: ShieldCheck },
  { name: 'Notifications', path: '/tenant/notifications', icon: Bell },
  { name: 'Profile & Settings', path: '/tenant/profile', icon: User },
];

export const TenantDesktopSidebar: React.FC<TenantDesktopSidebarProps> = ({
  propertyName,
  propertyLogoData,
  tenantName,
  roomLabel,
  onLogout,
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => {
    if (path === '/tenant') return location.pathname === '/tenant';
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <aside className="hidden lg:flex lg:flex-col h-full w-64 bg-[var(--sidebar-background)] text-[var(--sidebar-foreground)] border-r border-[var(--sidebar-border)] flex-shrink-0">
      <div className="p-4 border-b border-[var(--sidebar-border)] flex items-center gap-3">
        {propertyLogoData ? (
          <img
            src={propertyLogoData}
            alt={propertyName}
            className="w-10 h-10 rounded-xl object-cover border border-[var(--sidebar-border)] flex-shrink-0"
          />
        ) : (
          <div className="w-10 h-10 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center flex-shrink-0">
            <Home className="w-5 h-5" />
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-bold text-[var(--sidebar-foreground)] truncate">{propertyName || 'HOD Realty'}</p>
          <p className="text-xs text-[var(--sidebar-muted)] truncate">Tenant Portal</p>
        </div>
      </div>

      <div className="p-3 border-b border-[var(--sidebar-border)]">
        <button
          type="button"
          onClick={() => navigate('/tenant/dues')}
          className="btn-primary w-full gap-2"
        >
          <IndianRupee className="w-4 h-4 stroke-[2.5]" />
          <span>Pay Dues</span>
        </button>
      </div>

      <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-2.5 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/tenant'}
              className={`flex items-center min-h-[40px] px-3 py-2 text-sm font-medium rounded-xl transition-colors ${
                active
                  ? 'bg-[var(--sidebar-active-background)] text-[var(--sidebar-active-foreground)] font-semibold'
                  : 'text-[var(--sidebar-foreground)]/80 hover:bg-[var(--sidebar-hover-background)] hover:text-[var(--sidebar-foreground)]'
              }`}
            >
              <Icon className={`w-4 h-4 mr-3 flex-shrink-0 ${active ? 'text-[var(--sidebar-active-foreground)]' : 'text-[var(--sidebar-muted)]'}`} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[var(--sidebar-border)] bg-[var(--sidebar-hover-background)]/40 space-y-2.5">
        <div className="px-1">
          <p className="text-xs font-bold text-[var(--sidebar-foreground)] truncate">{tenantName}</p>
          <p className="text-[11px] text-[var(--sidebar-muted)] truncate">{roomLabel}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full min-h-[38px] px-3 py-1.5 rounded-lg border border-red-500/30 bg-red-600/10 hover:bg-red-600/20 text-red-600 dark:text-red-300 text-xs font-semibold flex items-center justify-center gap-1.5"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

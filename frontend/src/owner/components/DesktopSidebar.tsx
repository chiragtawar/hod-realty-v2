import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  DoorClosed,
  Users,
  WalletCards,
  FileText,
  Zap,
  TrendingDown,
  BarChart3,
  UserCheck,
  Settings,
  Sparkles,
  LogOut,
  ArrowLeftRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import { BrandHeader } from '@/shared/components/BrandHeader';
import { CollectPaymentButton } from './CollectPaymentButton';

interface DesktopSidebarProps {
  currentUser: { fullName: string; email: string; role: string };
  onCollectClick: () => void;
  onRoleSwitch: () => void;
  onLogout: () => void;
}

const mainNavItems = [
  { name: 'Dashboard', path: '/owner', icon: LayoutDashboard },
  { name: 'Properties', path: '/owner/properties', icon: Building2 },
  { name: 'Rooms', path: '/owner/rooms', icon: DoorClosed },
  { name: 'Tenants', path: '/owner/tenants', icon: Users },
  { name: 'Collections', path: '/owner/collections', icon: WalletCards },
];

const moreNavItems = [
  { name: 'Bills', path: '/owner/bills', icon: FileText },
  { name: 'Meter Readings', path: '/owner/meter-readings', icon: Zap },
  { name: 'Expenses', path: '/owner/expenses', icon: TrendingDown },
  { name: 'Reports', path: '/owner/reports', icon: BarChart3 },
  { name: 'Team & Roles', path: '/owner/team', icon: UserCheck },
  { name: 'Settings', path: '/owner/settings', icon: Settings },
  { name: 'Subscription', path: '/owner/subscription', icon: Sparkles },
];

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  currentUser,
  onCollectClick,
  onRoleSwitch,
  onLogout,
}) => {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    const stored = localStorage.getItem('hod_sidebar_collapsed');
    return stored === 'true';
  });
  const [moreOpen, setMoreOpen] = useState<boolean>(() => {
    const stored = localStorage.getItem('hod_sidebar_more_open');
    return stored !== null ? stored === 'true' : true;
  });

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('hod_sidebar_collapsed', String(next));
      return next;
    });
  };

  const toggleMore = () => {
    setMoreOpen((prev) => {
      const next = !prev;
      localStorage.setItem('hod_sidebar_more_open', String(next));
      return next;
    });
  };

  const isItemActive = (path: string) => {
    if (path === '/owner') return location.pathname === '/owner';
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const initials = currentUser.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <aside
      className={`hidden lg:flex lg:flex-col h-full bg-[var(--sidebar-background)] text-[var(--sidebar-foreground)] border-r border-[var(--sidebar-border)] flex-shrink-0 transition-all duration-200 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Header & Collapse Toggle */}
      <div className="p-4 border-b border-[var(--sidebar-border)] flex items-center justify-between gap-2">
        {!collapsed && <BrandHeader subtitle="Owner Portal" onDark />}
        <button
          type="button"
          onClick={toggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="w-9 h-9 rounded-lg border border-[var(--sidebar-border)] text-[var(--sidebar-muted)] hover:text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-hover-background)] flex items-center justify-center flex-shrink-0 mx-auto"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Prominent Collect Payment CTA */}
      <div className="p-3 border-b border-[var(--sidebar-border)]">
        <CollectPaymentButton variant="sidebar" collapsed={collapsed} onClick={onCollectClick} />
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-2.5 space-y-3">
        <div className="space-y-0.5">
          {!collapsed && (
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--sidebar-muted)]">
              Main Menu
            </div>
          )}
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.path);
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/owner'}
                title={item.name}
                className={`flex items-center min-h-[38px] px-3 py-1.5 text-sm font-medium rounded-xl transition-colors ${
                  collapsed ? 'justify-center' : ''
                } ${
                  active
                    ? 'bg-[var(--sidebar-active-background)] text-[var(--sidebar-active-foreground)] font-semibold'
                    : 'text-[var(--sidebar-foreground)]/80 hover:bg-[var(--sidebar-hover-background)] hover:text-[var(--sidebar-foreground)]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 flex-shrink-0 ${collapsed ? '' : 'mr-3'} ${
                    active ? 'text-[var(--sidebar-active-foreground)]' : 'text-[var(--sidebar-muted)]'
                  }`}
                />
                {!collapsed && <span>{item.name}</span>}
              </NavLink>
            );
          })}
        </div>

        <div className="pt-2 border-t border-[var(--sidebar-border)]">
          {!collapsed && (
            <button
              type="button"
              onClick={toggleMore}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--sidebar-muted)] hover:text-[var(--sidebar-foreground)] rounded-lg"
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                More
              </span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
            </button>
          )}

          {(moreOpen || collapsed) && (
            <div className="mt-0.5 space-y-0.5">
              {moreNavItems.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item.path);
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    title={item.name}
                    className={`flex items-center min-h-[36px] px-3 py-1.5 text-sm font-medium rounded-xl transition-colors ${
                      collapsed ? 'justify-center' : 'pl-4'
                    } ${
                      active
                        ? 'bg-[var(--sidebar-active-background)] text-[var(--sidebar-active-foreground)] font-semibold'
                        : 'text-[var(--sidebar-foreground)]/80 hover:bg-[var(--sidebar-hover-background)] hover:text-[var(--sidebar-foreground)]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 flex-shrink-0 ${collapsed ? '' : 'mr-3'} ${
                        active ? 'text-[var(--sidebar-active-foreground)]' : 'text-[var(--sidebar-muted)]'
                      }`}
                    />
                    {!collapsed && <span>{item.name}</span>}
                  </NavLink>
                );
              })}
            </div>
          )}
        </div>
      </nav>

      {/* Profile & Actions */}
      <div className="p-3 border-t border-[var(--sidebar-border)] bg-[var(--sidebar-hover-background)]/40">
        {!collapsed && (
          <div className="flex items-center justify-between mb-2.5 px-1">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center font-bold text-xs flex-shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--sidebar-foreground)] truncate">{currentUser.fullName}</p>
                <p className="text-[10px] text-[var(--sidebar-muted)] truncate">{currentUser.email}</p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--sidebar-active-background)] text-[var(--sidebar-active-foreground)]">
              {currentUser.role}
            </span>
          </div>
        )}

        <div className={`grid gap-1.5 ${collapsed ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <button
            type="button"
            onClick={onRoleSwitch}
            title="Switch to Tenant View"
            className="flex items-center justify-center min-h-[38px] py-1.5 px-2 bg-[var(--sidebar-active-background)]/60 hover:bg-[var(--sidebar-active-background)] border border-[var(--sidebar-border)] text-[var(--sidebar-foreground)] rounded-lg text-[11px] font-semibold"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            {!collapsed && <span className="ml-1">Tenant</span>}
          </button>
          <button
            type="button"
            onClick={onLogout}
            title="Log Out"
            className="flex items-center justify-center min-h-[38px] py-1.5 px-2 bg-red-600/10 hover:bg-red-600/20 border border-red-500/30 text-red-600 dark:text-red-300 rounded-lg text-[11px] font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" />
            {!collapsed && <span className="ml-1">Log Out</span>}
          </button>
        </div>
      </div>
    </aside>
  );
};

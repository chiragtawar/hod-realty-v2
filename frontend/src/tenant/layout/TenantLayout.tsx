import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { authApi } from '@/security/auth/authApi';
import { tenantApi } from '@/tenant/api/tenantApi';
import { TenantSummary } from '@/tenant/types';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { AppearanceMode } from '@/shared/theme/themes';
import { TenantDesktopSidebar } from '@/tenant/components/TenantDesktopSidebar';
import { TenantMobileHeader } from '@/tenant/components/TenantMobileHeader';
import { TenantBottomNavigation } from '@/tenant/components/TenantBottomNavigation';
import { TenantMenuDrawer } from '@/tenant/components/TenantMenuDrawer';
import { OfflineBanner } from '@/shared/components/OfflineBanner';
import { PwaUpdateBanner } from '@/shared/components/PwaUpdateBanner';
import { clearOfflineNamespace } from '@/shared/offline/offlineStore';

export const TenantLayout: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [summary, setSummary] = useState<TenantSummary | null>(null);
  const navigate = useNavigate();
  const { setTheme } = useTheme();

  useEffect(() => {
    tenantApi
      .getHomeSummary()
      .then((res) => {
        setSummary(res);
        setTheme(
          res.propertyThemeKey || 'classic',
          (res.appearanceMode as AppearanceMode) || 'LIGHT'
        );
      })
      .catch(() => {
        // fallback to cached theme
      });
  }, []);

  const handleLogout = async () => {
    await clearOfflineNamespace().catch(() => {});
    await authApi.logout();
    localStorage.removeItem('hod_user');
    localStorage.removeItem('hod_org');
    navigate('/login');
  };

  const propertyName = summary?.propertyName || 'HOD Realty';
  const tenantName = summary?.tenantName || 'Resident';
  const roomLabel = `Room ${summary?.roomNumber || '-'}${summary?.floor ? ` • ${summary.floor}` : ''}`;

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden bg-[var(--hod-bg)]">
      <PwaUpdateBanner />
      <OfflineBanner />
      <div className="flex-1 flex min-h-0 min-w-0 overflow-hidden">
        <TenantDesktopSidebar
          propertyName={propertyName}
          propertyLogoData={summary?.propertyLogoData}
          tenantName={tenantName}
          roomLabel={roomLabel}
          onLogout={handleLogout}
        />

        <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden">
          <TenantMobileHeader
            propertyName={propertyName}
            propertyLogoData={summary?.propertyLogoData}
            onOpenMenu={() => setMenuOpen(true)}
          />

          <main className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 lg:pb-8">
            <div className="max-w-5xl mx-auto">
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      <TenantBottomNavigation />

      <TenantMenuDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        tenantName={tenantName}
        propertyName={propertyName}
        roomLabel={roomLabel}
        onLogout={handleLogout}
      />
    </div>
  );
};

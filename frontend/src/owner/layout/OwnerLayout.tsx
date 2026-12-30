import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/security/auth/authApi';
import { ownerApi } from '@/owner/api/ownerApi';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { AppearanceMode } from '@/shared/theme/themes';
import { SampleDataBanner } from '@/shared/components/SampleDataBanner';
import { OfflineBanner } from '@/shared/components/OfflineBanner';
import { PwaUpdateBanner } from '@/shared/components/PwaUpdateBanner';
import { clearOfflineNamespace } from '@/shared/offline/offlineStore';
import { DesktopSidebar } from '@/owner/components/DesktopSidebar';
import { MobileHeader } from '@/owner/components/MobileHeader';
import { MobileBottomNavigation } from '@/owner/components/MobileBottomNavigation';
import { MobileMenuDrawer } from '@/owner/components/MobileMenuDrawer';
import { RecordCollectionModal } from '@/owner/components/RecordCollectionModal';

export const OwnerLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collectModalOpen, setCollectModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ fullName: string; email: string; role: string }>({
    fullName: 'Vikram Malhotra',
    email: 'vikram@hodrealty.in',
    role: 'OWNER',
  });

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { setTheme } = useTheme();

  useEffect(() => {
    ownerApi.getThemePreference()
      .then((pref) => {
        if (pref?.themeKey) {
          setTheme(pref.themeKey, (pref.appearanceMode as AppearanceMode) || 'LIGHT');
        }
      })
      .catch(() => {
        // fallback to cached theme
      });
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('hod_user');
    if (stored) {
      try {
        const u = JSON.parse(stored);
        if (u.fullName) {
          setCurrentUser({
            fullName: u.fullName,
            email: u.email || 'vikram@hodrealty.in',
            role: u.role || 'OWNER',
          });
        }
      } catch {
        // ignore invalid localStorage JSON
      }
    }
  }, []);

  const handleRoleSwitch = () => {
    navigate('/tenant');
  };

  const handleLogout = async () => {
    await clearOfflineNamespace().catch(() => {});
    await authApi.logout();
    localStorage.removeItem('hod_user');
    localStorage.removeItem('hod_org');
    navigate('/login');
  };

  const handleCollectionSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['owner'] });
  };

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden bg-[var(--hod-bg)]">
      <PwaUpdateBanner />
      <OfflineBanner />
      <SampleDataBanner />

      <div className="flex-1 flex min-h-0 min-w-0 overflow-hidden">
        {/* Desktop & Tablet Landscape Sidebar (>= 1024px) */}
        <DesktopSidebar
          currentUser={currentUser}
          onCollectClick={() => setCollectModalOpen(true)}
          onRoleSwitch={handleRoleSwitch}
          onLogout={handleLogout}
        />

        {/* Main Column */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden">
          {/* Mobile & Tablet Portrait Header (< 1024px) */}
          <MobileHeader onOpenMenu={() => setMobileMenuOpen(true)} />

          {/* Main Content Area (only this container scrolls vertically) */}
          <main className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 lg:pb-8">
            <div className="max-w-7xl mx-auto">
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      {/* Mobile & Tablet Portrait Bottom Navigation (< 1024px) */}
      <MobileBottomNavigation onCollectClick={() => setCollectModalOpen(true)} />

      {/* Mobile Secondary Navigation Drawer */}
      <MobileMenuDrawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        currentUser={currentUser}
        onRoleSwitch={handleRoleSwitch}
        onLogout={handleLogout}
      />

      {/* Global Quick Collect Payment Modal */}
      <RecordCollectionModal
        isOpen={collectModalOpen}
        onClose={() => setCollectModalOpen(false)}
        onSuccess={handleCollectionSuccess}
      />
    </div>
  );
};

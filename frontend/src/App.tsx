import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from '@/public/LandingPage';
import { LoginPage } from '@/security/auth/LoginPage';
import { RequireAuth } from '@/security/guards/RequireAuth';
import { OwnerLayout } from '@/owner/layout/OwnerLayout';
import { TenantLayout } from '@/tenant/layout/TenantLayout';

// Primary Owner Pages
import { OwnerDashboardPage } from '@/owner/pages/dashboard/OwnerDashboardPage';
import { PropertiesPage } from '@/owner/pages/properties/PropertiesPage';
import { RoomsPage } from '@/owner/pages/rooms/RoomsPage';
import { TenantsPage } from '@/owner/pages/tenants/TenantsPage';
import { CollectionsPage } from '@/owner/pages/collections/CollectionsPage';

// Secondary Owner Pages (lazy loaded)
const BillsPage = lazy(() => import('@/owner/pages/bills/BillsPage').then((m) => ({ default: m.BillsPage })));
const MeterReadingsPage = lazy(() => import('@/owner/pages/meter-readings/MeterReadingsPage').then((m) => ({ default: m.MeterReadingsPage })));
const ExpensesPage = lazy(() => import('@/owner/pages/expenses/ExpensesPage').then((m) => ({ default: m.ExpensesPage })));
const ReportsPage = lazy(() => import('@/owner/pages/reports/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const TeamPage = lazy(() => import('@/owner/pages/team/TeamPage').then((m) => ({ default: m.TeamPage })));
const SettingsPage = lazy(() => import('@/owner/pages/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const SubscriptionPage = lazy(() => import('@/owner/pages/subscription/SubscriptionPage').then((m) => ({ default: m.SubscriptionPage })));

// Primary Tenant Pages
import { TenantHomePage } from '@/tenant/pages/home/TenantHomePage';
import { TenantDuesPage } from '@/tenant/pages/dues/TenantDuesPage';
import { TenantElectricityPage } from '@/tenant/pages/electricity/TenantElectricityPage';
import { TenantProfilePage } from '@/tenant/pages/profile/TenantProfilePage';

// Secondary Tenant Pages (lazy loaded)
const TenantHistoryPage = lazy(() => import('@/tenant/pages/history/TenantHistoryPage').then((m) => ({ default: m.TenantHistoryPage })));
const TenantComplaintsPage = lazy(() => import('@/tenant/pages/complaints/TenantComplaintsPage').then((m) => ({ default: m.TenantComplaintsPage })));
const TenantDepositPage = lazy(() => import('@/tenant/pages/deposit/TenantDepositPage').then((m) => ({ default: m.TenantDepositPage })));
const TenantNotificationsPage = lazy(() => import('@/tenant/pages/notifications/TenantNotificationsPage').then((m) => ({ default: m.TenantNotificationsPage })));

const PageLoader = () => (
  <div className="flex items-center justify-center py-20">
    <div className="w-8 h-8 border-2 border-[var(--hod-primary)] border-t-transparent rounded-full animate-spin" />
  </div>
);

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Landing & Authentication */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Owner Portal Routes */}
          <Route
            path="/owner"
            element={
              <RequireAuth portal="owner">
                <OwnerLayout />
              </RequireAuth>
            }
          >
            <Route index element={<OwnerDashboardPage />} />
            <Route path="properties" element={<PropertiesPage />} />
            <Route path="rooms" element={<RoomsPage />} />
            <Route path="tenants" element={<TenantsPage />} />
            <Route path="collections" element={<CollectionsPage />} />
            <Route path="bills" element={<BillsPage />} />
            <Route path="meter-readings" element={<MeterReadingsPage />} />
            <Route path="expenses" element={<ExpensesPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="team" element={<TeamPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="subscription" element={<SubscriptionPage />} />
          </Route>

          {/* Tenant Portal Routes */}
          <Route
            path="/tenant"
            element={
              <RequireAuth portal="tenant">
                <TenantLayout />
              </RequireAuth>
            }
          >
            <Route index element={<TenantHomePage />} />
            <Route path="dues" element={<TenantDuesPage />} />
            <Route path="history" element={<TenantHistoryPage />} />
            <Route path="electricity" element={<TenantElectricityPage />} />
            <Route path="complaints" element={<TenantComplaintsPage />} />
            <Route path="deposit" element={<TenantDepositPage />} />
            <Route path="notifications" element={<TenantNotificationsPage />} />
            <Route path="profile" element={<TenantProfilePage />} />
          </Route>

          {/* Catch-all Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;

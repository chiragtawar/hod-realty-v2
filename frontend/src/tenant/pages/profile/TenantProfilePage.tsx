import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Sun, Moon, Monitor, LogOut, CheckCircle2 } from 'lucide-react';
import { tenantApi } from '@/tenant/api/tenantApi';
import { authApi } from '@/security/auth/authApi';
import { TenantSummary } from '@/tenant/types';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { AppearanceMode } from '@/shared/theme/themes';
import { InstallAppCard } from '@/shared/components/InstallAppCard';
import { AppInfoCard } from '@/shared/components/AppInfoCard';

export const TenantProfilePage: React.FC = () => {
  const [summary, setSummary] = useState<TenantSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedMsg, setSavedMsg] = useState('');
  const { themeKey, appearanceMode, setTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    tenantApi
      .getHomeSummary()
      .then((res) => setSummary(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleModeChange = async (mode: AppearanceMode) => {
    setTheme(summary?.propertyThemeKey || themeKey, mode);
    setSavedMsg('');
    try {
      await tenantApi.updateAppearanceMode(mode);
      setSavedMsg('Appearance preference updated.');
      setTimeout(() => setSavedMsg(''), 2500);
    } catch {
      // kept locally
    }
  };

  const handleLogout = async () => {
    await authApi.logout();
    localStorage.removeItem('hod_user');
    localStorage.removeItem('hod_org');
    navigate('/login');
  };

  if (loading) {
    return <div className="hod-card p-8 text-center text-sm text-[#5c7167]">Loading profile...</div>;
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-[#1c2b25]">Profile &amp; Settings</h1>
        <p className="text-sm text-[#5c7167]">Your tenancy details and display preferences</p>
      </div>

      {/* Tenant & Room Info */}
      <div className="hod-card p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-hod-primary text-white flex items-center justify-center font-bold text-lg">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#1c2b25]">{summary?.tenantName || 'Resident'}</h2>
            <p className="text-xs text-[#5c7167]">
              {summary?.propertyName} • {summary?.floor || 'Ground Floor'} • Room {summary?.roomNumber}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#e5ece8] text-xs">
          <div className="p-3 rounded-xl bg-[#f7faf8]">
            <p className="text-[#5c7167]">Monthly Rent</p>
            <p className="font-bold text-[#1c2b25] mt-0.5">
              ₹{(summary?.monthlyRent ?? 0).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#f7faf8]">
            <p className="text-[#5c7167]">Security Deposit</p>
            <p className="font-bold text-[#1c2b25] mt-0.5">
              ₹{(summary?.securityDeposit ?? 0).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#f7faf8]">
            <p className="text-[#5c7167]">Move-in Date</p>
            <p className="font-bold text-[#1c2b25] mt-0.5">{summary?.moveInDate || '-'}</p>
          </div>
        </div>
      </div>

      {/* Appearance Mode (Light / Dark / System — property colour stays locked) */}
      <div className="hod-card p-5 space-y-3">
        <div>
          <h2 className="text-base font-bold text-[#1c2b25]">Appearance Mode</h2>
          <p className="text-xs text-[#5c7167]">
            Choose Light, Dark, or System mode. Property branding colours are managed by {summary?.propertyName || 'your property'}.
          </p>
        </div>

        {savedMsg && (
          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-1.5 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{savedMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2.5">
          {(
            [
              { value: 'LIGHT', label: 'Light', icon: Sun },
              { value: 'DARK', label: 'Dark', icon: Moon },
              { value: 'SYSTEM', label: 'System', icon: Monitor },
            ] as const
          ).map((m) => {
            const Icon = m.icon;
            const selected = appearanceMode === m.value;
            return (
              <button
                key={m.value}
                type="button"
                onClick={() => handleModeChange(m.value)}
                className={`flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  selected
                    ? 'bg-hod-primary text-white border-transparent'
                    : 'bg-white border-[#e5ece8] text-[#1c2b25] hover:bg-[#f7faf8]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <InstallAppCard />
      <AppInfoCard />

      <button
        type="button"
        onClick={handleLogout}
        className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-sm font-semibold flex items-center justify-center gap-2"
      >
        <LogOut className="w-4 h-4" />
        <span>Logout</span>
      </button>
    </div>
  );
};

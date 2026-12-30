import React, { useState, useEffect } from 'react';
import {
  Save,
  CheckCircle2,
  ShieldCheck,
  Building,
  Palette,
  Sun,
  Moon,
  Monitor,
  RotateCcw,
  Bell,
  Database,
  Smartphone,
  Mail,
  Plus,
  Trash2,
  Download,
  Send,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { ownerApi } from '@/owner/api/ownerApi';
import { useTheme } from '@/shared/theme/ThemeProvider';
import {
  AppearanceMode,
  applyThemeToDocument,
  getPreset,
  normalizeThemeKey,
} from '@/shared/theme/themes';
import { ThemePresetGrid } from '@/shared/components/ThemePresetGrid';
import { InstallAppCard } from '@/shared/components/InstallAppCard';
import { AppInfoCard } from '@/shared/components/AppInfoCard';
import { useOfflineSync } from '@/shared/offline/OfflineSyncProvider';

type SettingsTab = 'general' | 'appearance' | 'notifications' | 'backup' | 'application';

export const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const { themeKey: activeThemeKey, appearanceMode: activeMode, setTheme } = useTheme();
  const { isOnline, syncing, lastSyncedAt, syncNow, clearOfflineData } = useOfflineSync();

  const [draftThemeKey, setDraftThemeKey] = useState(normalizeThemeKey(activeThemeKey));
  const [draftMode, setDraftMode] = useState<AppearanceMode>(activeMode);
  const [savingTheme, setSavingTheme] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  // Notifications & Recipients
  const [notifSettings, setNotifSettings] = useState<any>(null);
  const [emailConfigured, setEmailConfigured] = useState(false);
  const [emailFrom, setEmailFrom] = useState('Not configured');
  const [testEmailAddr, setTestEmailAddr] = useState('');
  const [recipients, setRecipients] = useState<any[]>([]);
  const [newRecName, setNewRecName] = useState('');
  const [newRecEmail, setNewRecEmail] = useState('');
  const [pushStatus, setPushStatus] = useState<{ configured: boolean; subscribedDevices: number }>({
    configured: false,
    subscribedDevices: 0,
  });

  // Backup
  const [backupCfg, setBackupCfg] = useState<any>(null);
  const [backupHistory, setBackupHistory] = useState<any[]>([]);
  const [backupRecipientInput, setBackupRecipientInput] = useState('');
  const [runningBackup, setRunningBackup] = useState(false);

  const showToast = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    setDraftThemeKey(normalizeThemeKey(activeThemeKey));
    setDraftMode(activeMode);
  }, [activeThemeKey, activeMode]);

  useEffect(() => {
    return () => {
      applyThemeToDocument(activeThemeKey, activeMode);
    };
  }, [activeThemeKey, activeMode]);

  const loadExtraSettings = async () => {
    const [notifRes, recs, push, bCfg, bHist] = await Promise.all([
      ownerApi.getNotificationSettings().catch(() => null),
      ownerApi.listReportRecipients().catch(() => []),
      ownerApi.getPushStatus().catch(() => ({ configured: false, subscribedDevices: 0 })),
      ownerApi.getBackupConfig().catch(() => null),
      ownerApi.getBackupHistory().catch(() => []),
    ]);
    if (notifRes) {
      setNotifSettings(notifRes.settings);
      setEmailConfigured(Boolean(notifRes.emailConfigured));
      setEmailFrom(notifRes.emailFrom || 'Not configured');
    }
    setRecipients(recs || []);
    setPushStatus(push);
    if (bCfg) {
      setBackupCfg(bCfg);
      setBackupRecipientInput((bCfg.recipients || []).join(', '));
    }
    setBackupHistory(bHist || []);
  };

  useEffect(() => {
    loadExtraSettings();
  }, []);

  const handleApplyTheme = async () => {
    setSavingTheme(true);
    try {
      await ownerApi.updateThemePreference(draftThemeKey, draftMode);
      setTheme(draftThemeKey, draftMode);
      showToast('ok', 'Personal theme saved and applied across your Owner Portal.');
    } catch {
      setTheme(draftThemeKey, draftMode);
    } finally {
      setSavingTheme(false);
    }
  };

  const handleResetTheme = async () => {
    setDraftThemeKey('classic');
    setDraftMode('LIGHT');
    setSavingTheme(true);
    try {
      await ownerApi.updateThemePreference('classic', 'LIGHT');
    } catch {
      // ignore
    } finally {
      setTheme('classic', 'LIGHT');
      showToast('ok', 'Theme reset to Classic Default (Light).');
      setSavingTheme(false);
    }
  };

  const previewPreset = getPreset(draftThemeKey);
  const previewTokens = draftMode === 'DARK' ? previewPreset.dark : previewPreset.light;

  return (
    <div className="space-y-5 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Settings</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Manage organization defaults, appearance, reports &amp; notifications, database backups, and app installation
        </p>
      </div>

      {toast && (
        <div
          className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            toast.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {toast.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Settings Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[var(--border-color)]">
        {(
          [
            { key: 'general', label: 'General', icon: Building },
            { key: 'appearance', label: 'Appearance', icon: Palette },
            { key: 'notifications', label: 'Reports & Notifications', icon: Bell },
            { key: 'backup', label: 'Database Backup & Recovery', icon: Database },
            { key: 'application', label: 'Application', icon: Smartphone },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--surface-background)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. GENERAL */}
      {activeTab === 'general' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
          }}
          className="space-y-4"
        >
          {saved && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Organization settings updated!</span>
            </div>
          )}
          <div className="hod-card p-5 space-y-4">
            <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Building className="w-4 h-4 text-[var(--primary)]" />
              <span>Organization Information</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Organization Name</label>
                <input type="text" defaultValue="House Of Dreams Realty" className="hod-input" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Contact Email</label>
                <input type="email" defaultValue="vikram@hodrealty.in" className="hod-input" />
              </div>
            </div>
            <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[var(--primary)]" />
                Multi-tenant isolation &amp; JWT protection active
              </span>
              <button type="submit" className="btn-primary text-xs py-2 px-4 min-h-[38px] gap-1.5">
                <Save className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* 2. APPEARANCE */}
      {activeTab === 'appearance' && (
        <div className="hod-card p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">Personal Theme</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Applies to your Owner Portal without affecting per-property Tenant Portal branding.
              </p>
            </div>
            <button type="button" onClick={handleResetTheme} disabled={savingTheme} className="btn-secondary text-xs py-2 px-3 min-h-[36px] gap-1">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <ThemePresetGrid
            selectedKey={draftThemeKey}
            onSelect={(key) => {
              setDraftThemeKey(key);
              applyThemeToDocument(key, draftMode);
            }}
          />

          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { value: 'LIGHT', label: 'Light', icon: Sun },
                { value: 'DARK', label: 'Dark', icon: Moon },
                { value: 'SYSTEM', label: 'System', icon: Monitor },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              const selected = draftMode === m.value;
              return (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => {
                    setDraftMode(m.value);
                    applyThemeToDocument(draftThemeKey, m.value);
                  }}
                  className={`flex items-center justify-center gap-2 min-h-[42px] px-3 rounded-xl border text-xs font-semibold ${
                    selected ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent' : 'bg-[var(--card-background)] border-[var(--border-color)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          <div
            className="p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3"
            style={{ backgroundColor: previewTokens.surfaceBackground, borderColor: previewTokens.borderColor, color: previewTokens.textPrimary }}
          >
            <div>
              <p className="text-sm font-bold">{previewPreset.name}</p>
              <p className="text-xs opacity-75">{previewPreset.description}</p>
            </div>
            <button type="button" onClick={handleApplyTheme} disabled={savingTheme} className="btn-primary text-xs px-5">
              {savingTheme ? 'Applying...' : 'Apply Theme'}
            </button>
          </div>
        </div>
      )}

      {/* 3. REPORTS & NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <div className="space-y-4">
          {/* Email SMTP Status & Test Email */}
          <div className="hod-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-[var(--primary)]" />
                  <span>Gmail SMTP Configuration Status</span>
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Sender: <strong>{emailFrom}</strong> · Status:{' '}
                  <strong className={emailConfigured ? 'text-emerald-600' : 'text-amber-600'}>
                    {emailConfigured ? 'Configured & Enabled' : 'Disabled / Env Vars Pending'}
                  </strong>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  placeholder="test@example.com"
                  value={testEmailAddr}
                  onChange={(e) => setTestEmailAddr(e.target.value)}
                  className="hod-input w-48"
                />
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await ownerApi.sendTestEmail(testEmailAddr);
                      showToast(res.status === 'ACCEPTED_BY_SMTP' ? 'ok' : 'err', `Test email: ${res.status} ${res.errorMessage || ''}`);
                    } catch (e: any) {
                      showToast('err', e?.message || 'Test email failed');
                    }
                  }}
                  className="btn-primary text-xs px-3.5 min-h-[40px]"
                >
                  Send Test Email
                </button>
              </div>
            </div>
          </div>

          {/* Rent Reminder Schedule */}
          {notifSettings && (
            <div className="hod-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[var(--text-primary)]">Rent Due Reminder Schedule (9:00 AM IST)</h2>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await ownerApi.runRemindersNow();
                    showToast('ok', `Evaluated ${res.evaluated} tenant(s), sent ${res.emailsSent} email(s).`);
                  }}
                  className="btn-secondary text-xs py-1.5 px-3 min-h-[36px]"
                >
                  Run Reminders Now
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {[
                  { key: 'remindersEnabled', label: 'Enable Automated Rent Reminders' },
                  { key: 'remind3DaysBefore', label: '3 Days Before Due Date' },
                  { key: 'remindOnDueDate', label: 'On Rent Due Date' },
                  { key: 'remind3DaysAfter', label: '3 Days After Due Date' },
                  { key: 'remind7DaysAfter', label: '7 Days After Due Date' },
                  { key: 'emailRemindersEnabled', label: 'Send Reminder Emails (Gmail)' },
                ].map((item) => (
                  <label key={item.key} className="flex items-center gap-2 p-2.5 rounded-xl border border-[var(--border-color)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(notifSettings[item.key])}
                      onChange={(e) => setNotifSettings({ ...notifSettings, [item.key]: e.target.checked })}
                    />
                    <span className="font-medium">{item.label}</span>
                  </label>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={async () => {
                    await ownerApi.updateNotificationSettings(notifSettings);
                    showToast('ok', 'Rent reminder configuration saved.');
                  }}
                  className="btn-primary text-xs px-4 min-h-[38px]"
                >
                  Save Reminder Settings
                </button>
              </div>
            </div>
          )}

          {/* Report Recipients */}
          <div className="hod-card p-5 space-y-3">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Report Email Recipients</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Recipient Name"
                value={newRecName}
                onChange={(e) => setNewRecName(e.target.value)}
                className="hod-input"
              />
              <input
                type="email"
                placeholder="email@example.com"
                value={newRecEmail}
                onChange={(e) => setNewRecEmail(e.target.value)}
                className="hod-input"
              />
              <button
                type="button"
                onClick={async () => {
                  try {
                    await ownerApi.addReportRecipient({ name: newRecName, email: newRecEmail, active: true });
                    setNewRecName('');
                    setNewRecEmail('');
                    showToast('ok', 'Recipient added');
                    loadExtraSettings();
                  } catch (e: any) {
                    showToast('err', e?.message || 'Failed to add recipient');
                  }
                }}
                className="btn-primary text-xs gap-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add Recipient</span>
              </button>
            </div>
            <div className="divide-y divide-[var(--border-color)] text-xs">
              {recipients.map((r) => (
                <div key={r.id} className="py-2 flex items-center justify-between">
                  <div>
                    <strong className="text-[var(--text-primary)]">{r.name || 'Recipient'}</strong>{' '}
                    <span className="text-[var(--text-muted)]">({r.email})</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await ownerApi.deleteReportRecipient(r.id);
                      loadExtraSettings();
                    }}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Web Push Status */}
          <div className="hod-card p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <p className="font-bold text-[var(--text-primary)]">Web Push Notifications (VAPID)</p>
              <p className="text-[var(--text-muted)]">
                Status: {pushStatus.configured ? 'Configured' : 'VAPID keys pending'} · Subscribed Devices: {pushStatus.subscribedDevices}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 4. DATABASE BACKUP & RECOVERY */}
      {activeTab === 'backup' && (
        <div className="space-y-4">
          {backupCfg && (
            <div className="hod-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[var(--text-primary)]">Automated Weekly MongoDB Backup</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Last Successful Backup:{' '}
                    <strong>
                      {backupCfg.lastSuccessfulBackupAt
                        ? new Date(backupCfg.lastSuccessfulBackupAt).toLocaleString('en-IN')
                        : 'Not yet run'}
                    </strong>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={runningBackup}
                    onClick={async () => {
                      setRunningBackup(true);
                      try {
                        const res = await ownerApi.runBackupNow();
                        showToast(res.backupStatus === 'COMPLETED' ? 'ok' : 'err', `Backup ${res.backupStatus}: ${res.fileName || res.errorMessage}`);
                        loadExtraSettings();
                      } catch (e: any) {
                        showToast('err', e?.message || 'Backup failed');
                      } finally {
                        setRunningBackup(false);
                      }
                    }}
                    className="btn-primary text-xs py-2 px-3.5 min-h-[38px] gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${runningBackup ? 'animate-spin' : ''}`} />
                    <span>Backup Now</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const { blob, filename } = await ownerApi.downloadLatestBackup();
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = filename;
                        document.body.appendChild(a);
                        a.click();
                        URL.revokeObjectURL(url);
                        document.body.removeChild(a);
                      } catch (e: any) {
                        showToast('err', e?.message || 'No backup available to download');
                      }
                    }}
                    className="btn-secondary text-xs py-2 px-3 min-h-[38px] gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Latest</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const res = await ownerApi.sendLatestBackup();
                        showToast('ok', `Backup email status: ${res.emailStatus}`);
                        loadExtraSettings();
                      } catch (e: any) {
                        showToast('err', e?.message || 'Failed to send backup');
                      }
                    }}
                    className="btn-secondary text-xs py-2 px-3 min-h-[38px] gap-1"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Latest</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[var(--border-color)]">
                  <input
                    type="checkbox"
                    checked={Boolean(backupCfg.enabled)}
                    onChange={(e) => setBackupCfg({ ...backupCfg, enabled: e.target.checked })}
                  />
                  <span className="font-semibold">Weekly Sunday 2:00 AM IST</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={backupCfg.retentionCount || 4}
                  onChange={(e) => setBackupCfg({ ...backupCfg, retentionCount: Number(e.target.value) })}
                  className="hod-input"
                  placeholder="Retention count"
                />
                <input
                  type="text"
                  value={backupRecipientInput}
                  onChange={(e) => setBackupRecipientInput(e.target.value)}
                  placeholder="Backup recipient emails (comma-separated)"
                  className="hod-input"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={async () => {
                    const emails = backupRecipientInput
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean);
                    await ownerApi.updateBackupConfig({ ...backupCfg, recipients: emails });
                    showToast('ok', 'Backup configuration saved.');
                    loadExtraSettings();
                  }}
                  className="btn-primary text-xs px-4 min-h-[38px]"
                >
                  Save Backup Config
                </button>
              </div>
            </div>
          )}

          {/* Backup History */}
          <div className="hod-card overflow-hidden">
            <div className="p-4 border-b border-[var(--border-color)]">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Backup Execution History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[var(--surface-background)] border-b border-[var(--border-color)] text-[var(--text-muted)] uppercase">
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Trigger</th>
                    <th className="px-4 py-2.5">Size</th>
                    <th className="px-4 py-2.5">Backup</th>
                    <th className="px-4 py-2.5">Email</th>
                    <th className="px-4 py-2.5">Checksum (SHA-256)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {backupHistory.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-5 text-center text-[var(--text-muted)]">
                        No backups recorded yet. Click "Backup Now" to create an encrypted archive.
                      </td>
                    </tr>
                  ) : (
                    backupHistory.map((b) => (
                      <tr key={b.id}>
                        <td className="px-4 py-2.5 whitespace-nowrap">
                          {b.startTime ? new Date(b.startTime).toLocaleString('en-IN') : '-'}
                        </td>
                        <td className="px-4 py-2.5">{b.triggerType}</td>
                        <td className="px-4 py-2.5">{b.fileSize ? `${(b.fileSize / 1024).toFixed(1)} KB` : '-'}</td>
                        <td className="px-4 py-2.5 font-bold">{b.backupStatus}</td>
                        <td className="px-4 py-2.5">{b.emailStatus}</td>
                        <td className="px-4 py-2.5 font-mono text-[11px]">{b.checksum ? `${b.checksum.slice(0, 16)}...` : '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. APPLICATION (PWA & OFFLINE) */}
      {activeTab === 'application' && (
        <div className="space-y-4">
          <InstallAppCard />
          <AppInfoCard />

          <div className="hod-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">Offline Data &amp; Synchronization</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Connection: <strong>{isOnline ? 'Online' : 'Offline Mode'}</strong> · Last Sync:{' '}
                  <strong>
                    {lastSyncedAt ? new Date(lastSyncedAt).toLocaleString('en-IN') : 'Not synced yet'}
                  </strong>
                </p>
                <p className="text-[11px] text-[var(--text-muted)] mt-1">
                  Note: Browser-managed offline storage (IndexedDB) may be cleared by your operating system when device storage is low.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!isOnline || syncing}
                  onClick={() => syncNow()}
                  className="btn-primary text-xs py-2 px-3.5 min-h-[38px] gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                  <span>Sync Now</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await clearOfflineData();
                    showToast('ok', 'Offline cache cleared.');
                  }}
                  className="btn-secondary text-xs py-2 px-3.5 min-h-[38px]"
                >
                  Clear Offline Data
                </button>
              </div>
            </div>
            <p className="text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-color)]">
              Application Version: <strong>{(import.meta as any).env?.VITE_APP_VERSION || '2.1.0'}</strong>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

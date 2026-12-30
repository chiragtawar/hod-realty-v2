import React from 'react';
import { RefreshCw, CheckCircle2, Sparkles, Info, Smartphone } from 'lucide-react';
import { usePwaUpdate } from '@/shared/pwa/PwaUpdateProvider';
import { useOfflineSync } from '@/shared/offline/OfflineSyncProvider';

export const AppInfoCard: React.FC = () => {
  const {
    currentVersion,
    currentBuildNumber,
    releaseInfo,
    updateAvailable,
    isCriticalUpdate,
    lastCheckedAt,
    checking,
    isStandalone,
    transactionBusy,
    checkForUpdates,
    applyUpdate,
  } = usePwaUpdate();
  const { isOnline } = useOfflineSync();

  const latestVersion = releaseInfo?.version || currentVersion;
  const lastCheckLabel = lastCheckedAt
    ? new Date(lastCheckedAt).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Not checked yet';

  const statusLabel = !isOnline
    ? 'Offline'
    : isCriticalUpdate
    ? 'Critical update required'
    : updateAvailable
    ? `Update available (v${latestVersion})`
    : 'Up to date';

  return (
    <div className="hod-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[var(--hod-primary-soft)] text-[var(--primary)] flex items-center justify-center flex-shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">Application Information</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Version management, installation mode, and release updates
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!isOnline || checking}
            onClick={() => checkForUpdates()}
            className="btn-secondary text-xs py-2 px-3 min-h-[38px] gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? 'Checking...' : 'Check for Updates'}</span>
          </button>

          {updateAvailable && !transactionBusy && (
            <button
              type="button"
              onClick={() => applyUpdate()}
              className="btn-primary text-xs py-2 px-3.5 min-h-[38px] gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Update Now</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs">
        <div className="p-2.5 rounded-xl bg-[var(--surface-background)] border border-[var(--border-color)]">
          <p className="text-[10px] text-[var(--text-muted)] uppercase font-semibold">Current Version</p>
          <p className="font-bold text-[var(--text-primary)] mt-0.5">
            v{currentVersion} (Build {currentBuildNumber})
          </p>
        </div>
        <div className="p-2.5 rounded-xl bg-[var(--surface-background)] border border-[var(--border-color)]">
          <p className="text-[10px] text-[var(--text-muted)] uppercase font-semibold">Latest Available</p>
          <p className="font-bold text-[var(--text-primary)] mt-0.5">v{latestVersion}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-[var(--surface-background)] border border-[var(--border-color)]">
          <p className="text-[10px] text-[var(--text-muted)] uppercase font-semibold">Last Check</p>
          <p className="font-bold text-[var(--text-primary)] mt-0.5">{lastCheckLabel}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-[var(--surface-background)] border border-[var(--border-color)]">
          <p className="text-[10px] text-[var(--text-muted)] uppercase font-semibold">Install Mode</p>
          <p className="font-bold text-[var(--text-primary)] mt-0.5 flex items-center gap-1">
            <Smartphone className="w-3 h-3 text-[var(--primary)]" />
            <span>{isStandalone ? 'Installed App' : 'Web Browser'}</span>
          </p>
        </div>
        <div className="p-2.5 rounded-xl bg-[var(--surface-background)] border border-[var(--border-color)] col-span-2 sm:col-span-1">
          <p className="text-[10px] text-[var(--text-muted)] uppercase font-semibold">Update Status</p>
          <p
            className={`font-bold mt-0.5 flex items-center gap-1 ${
              isCriticalUpdate
                ? 'text-red-600'
                : updateAvailable
                ? 'text-[var(--primary)]'
                : 'text-emerald-600'
            }`}
          >
            {!updateAvailable && isOnline && <CheckCircle2 className="w-3 h-3" />}
            <span>{statusLabel}</span>
          </p>
        </div>
      </div>

      {releaseInfo?.releaseNotes && releaseInfo.releaseNotes.length > 0 && (
        <div className="pt-3 border-t border-[var(--border-color)] space-y-1.5">
          <p className="text-xs font-bold text-[var(--text-primary)]">
            What&apos;s New {releaseInfo.releaseDate ? `(${releaseInfo.releaseDate})` : ''}
          </p>
          <ul className="list-disc list-inside space-y-1 text-xs text-[var(--text-secondary)]">
            {releaseInfo.releaseNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

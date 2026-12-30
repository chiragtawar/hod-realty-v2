import React from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { useOfflineSync } from '@/shared/offline/OfflineSyncProvider';

export const OfflineBanner: React.FC = () => {
  const { isOnline, syncing, lastSyncedAt, syncNow } = useOfflineSync();

  if (isOnline) return null;

  const lastSyncStr = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Not synced yet';

  return (
    <div className="bg-amber-100 dark:bg-amber-950/80 border-b border-amber-300 dark:border-amber-800 px-3 py-2 text-xs text-amber-950 dark:text-amber-100 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <WifiOff className="w-4 h-4 text-amber-700 dark:text-amber-300 flex-shrink-0" />
        <span className="font-semibold">
          Offline Mode – Showing previously synchronized data.
        </span>
        <span className="opacity-80">Last synced: {lastSyncStr}</span>
      </div>
      <button
        type="button"
        onClick={() => syncNow()}
        disabled={syncing}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-900/10 hover:bg-amber-900/20 font-semibold"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
        <span>Sync Now</span>
      </button>
    </div>
  );
};

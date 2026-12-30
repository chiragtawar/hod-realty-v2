import React from 'react';
import { Sparkles, RefreshCw, X } from 'lucide-react';
import { usePwaUpdate } from '@/shared/pwa/PwaUpdateProvider';

export const PwaUpdateBanner: React.FC = () => {
  const {
    updateAvailable,
    isCriticalUpdate,
    dismissedLater,
    transactionBusy,
    releaseInfo,
    applyUpdate,
    dismissUpdate,
  } = usePwaUpdate();

  if (!updateAvailable || dismissedLater || transactionBusy) return null;

  return (
    <div
      role="status"
      className={`px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2 border-b ${
        isCriticalUpdate
          ? 'bg-red-600 text-white border-red-700'
          : 'bg-[var(--hod-primary-soft)] text-[var(--hod-primary-soft-text)] border-[var(--border-color)]'
      }`}
    >
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 flex-shrink-0" />
        <span className="font-semibold">
          {isCriticalUpdate ? 'Critical Update Required' : 'New Update Available'}
          {releaseInfo?.version ? ` (v${releaseInfo.version})` : ''}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => applyUpdate()}
          className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg font-bold transition-colors ${
            isCriticalUpdate
              ? 'bg-white text-red-700 hover:bg-red-50'
              : 'bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]'
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Update Now</span>
        </button>

        {!isCriticalUpdate && (
          <button
            type="button"
            onClick={dismissUpdate}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg font-semibold opacity-80 hover:opacity-100"
          >
            <X className="w-3.5 h-3.5" />
            <span>Later</span>
          </button>
        )}
      </div>
    </div>
  );
};

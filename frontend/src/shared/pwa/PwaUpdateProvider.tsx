import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

export interface ReleaseInfo {
  version: string;
  buildNumber: string;
  releaseDate: string;
  minimumSupportedVersion: string;
  criticalUpdate: boolean;
  releaseNotes: string[];
}

interface PwaUpdateContextValue {
  currentVersion: string;
  currentBuildNumber: string;
  releaseInfo: ReleaseInfo | null;
  updateAvailable: boolean;
  isCriticalUpdate: boolean;
  lastCheckedAt: number | null;
  checking: boolean;
  dismissedLater: boolean;
  transactionBusy: boolean;
  isStandalone: boolean;
  setTransactionBusy: (busy: boolean) => void;
  checkForUpdates: () => Promise<void>;
  applyUpdate: () => Promise<void>;
  dismissUpdate: () => void;
}

const CURRENT_VERSION = ((import.meta as any).env?.VITE_APP_VERSION as string) || '2.1.0';
const CURRENT_BUILD = ((import.meta as any).env?.VITE_BUILD_NUMBER as string) || '1';

function compareSemver(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

const PwaUpdateContext = createContext<PwaUpdateContextValue>({
  currentVersion: CURRENT_VERSION,
  currentBuildNumber: CURRENT_BUILD,
  releaseInfo: null,
  updateAvailable: false,
  isCriticalUpdate: false,
  lastCheckedAt: null,
  checking: false,
  dismissedLater: false,
  transactionBusy: false,
  isStandalone: false,
  setTransactionBusy: () => {},
  checkForUpdates: async () => {},
  applyUpdate: async () => {},
  dismissUpdate: () => {},
});

export const PwaUpdateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [releaseInfo, setReleaseInfo] = useState<ReleaseInfo | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<number | null>(null);
  const [checking, setChecking] = useState(false);
  const [dismissedLater, setDismissedLater] = useState(false);
  const [transactionBusy, setTransactionBusy] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, reg) {
      if (reg) swRegRef.current = reg;
    },
  });

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    setIsStandalone(standalone);
  }, []);

  const checkForUpdates = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    setChecking(true);
    try {
      if (swRegRef.current) {
        await swRegRef.current.update().catch(() => {});
      }
      const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const info = (await res.json()) as ReleaseInfo;
        setReleaseInfo(info);
        if (compareSemver(info.version, CURRENT_VERSION) > 0) {
          setDismissedLater(false);
        }
      }
      setLastCheckedAt(Date.now());
    } catch {
      // Ignore network errors while checking updates
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    checkForUpdates();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkForUpdates();
      }
    };
    const onOnline = () => {
      checkForUpdates();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    const interval = window.setInterval(checkForUpdates, 30 * 60 * 1000);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
      window.clearInterval(interval);
    };
  }, [checkForUpdates]);

  const versionBehind =
    releaseInfo != null && compareSemver(releaseInfo.version, CURRENT_VERSION) > 0;
  const belowMinSupported =
    releaseInfo != null &&
    compareSemver(CURRENT_VERSION, releaseInfo.minimumSupportedVersion || '0.0.0') < 0;
  const isCriticalUpdate = Boolean((releaseInfo?.criticalUpdate && versionBehind) || belowMinSupported);
  const updateAvailable = needRefresh || versionBehind;

  const applyUpdate = useCallback(async () => {
    if (transactionBusy) return;
    try {
      if (needRefresh) {
        await updateServiceWorker(true);
      } else {
        if (swRegRef.current) {
          await swRegRef.current.update().catch(() => {});
        }
        window.location.reload();
      }
    } catch {
      window.location.reload();
    }
  }, [needRefresh, transactionBusy, updateServiceWorker]);

  const dismissUpdate = useCallback(() => {
    if (!isCriticalUpdate) {
      setDismissedLater(true);
    }
  }, [isCriticalUpdate]);

  return (
    <PwaUpdateContext.Provider
      value={{
        currentVersion: CURRENT_VERSION,
        currentBuildNumber: CURRENT_BUILD,
        releaseInfo,
        updateAvailable,
        isCriticalUpdate,
        lastCheckedAt,
        checking,
        dismissedLater,
        transactionBusy,
        isStandalone,
        setTransactionBusy,
        checkForUpdates,
        applyUpdate,
        dismissUpdate,
      }}
    >
      {children}
    </PwaUpdateContext.Provider>
  );
};

export const usePwaUpdate = () => useContext(PwaUpdateContext);

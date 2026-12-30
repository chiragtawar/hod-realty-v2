import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { httpClient } from '@/shared/api/httpClient';
import {
  clearAllOfflineStorage,
  getActiveNamespace,
  getOfflineItem,
  putOfflineItem,
} from './offlineStore';

interface OfflineContextValue {
  isOnline: boolean;
  syncing: boolean;
  lastSyncedAt: number | null;
  syncNow: () => Promise<void>;
  clearOfflineData: () => Promise<void>;
}

const OfflineContext = createContext<OfflineContextValue>({
  isOnline: true,
  syncing: false,
  lastSyncedAt: null,
  syncNow: async () => {},
  clearOfflineData: async () => {},
});

export const OfflineSyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);

  const loadMeta = useCallback(async () => {
    try {
      const meta = await getOfflineItem<{ timestamp: number }>('sync_meta');
      setLastSyncedAt(meta?.data?.timestamp ?? null);
    } catch {
      setLastSyncedAt(null);
    }
  }, []);

  const syncNow = useCallback(async () => {
    const token = httpClient.getToken();
    if (!token || !navigator.onLine) return;

    setSyncing(true);
    try {
      const rawUser = localStorage.getItem('hod_user');
      const role = rawUser ? String(JSON.parse(rawUser)?.role || '').toUpperCase() : '';

      if (role === 'TENANT') {
        const endpoints = [
          ['tenant_home', '/tenant/home'],
          ['tenant_dues', '/tenant/dues'],
          ['tenant_history', '/tenant/history'],
          ['tenant_electricity', '/tenant/electricity'],
          ['tenant_deposit', '/tenant/deposit'],
          ['tenant_notifications', '/tenant/notifications'],
          ['tenant_profile', '/tenant/profile'],
        ];
        await Promise.allSettled(
          endpoints.map(async ([k, ep]) => {
            const data = await httpClient.request(ep);
            await putOfflineItem(k, data);
          })
        );
      } else if (role) {
        const endpoints = [
          ['owner_dashboard', '/owner/dashboard?mode=MONTHLY'],
          ['owner_properties', '/owner/properties'],
          ['owner_rooms', '/owner/rooms'],
          ['owner_tenants', '/owner/tenants?status=ACTIVE'],
          ['owner_collections', '/owner/collections'],
        ];
        await Promise.allSettled(
          endpoints.map(async ([k, ep]) => {
            const data = await httpClient.request(ep);
            await putOfflineItem(k, data);
          })
        );
      }

      const now = Date.now();
      await putOfflineItem('sync_meta', { timestamp: now, namespace: getActiveNamespace() });
      setLastSyncedAt(now);
    } finally {
      setSyncing(false);
    }
  }, []);

  const clearOfflineData = useCallback(async () => {
    await clearAllOfflineStorage();
    setLastSyncedAt(null);
  }, []);

  useEffect(() => {
    loadMeta();
    const onOnline = () => {
      setIsOnline(true);
      syncNow();
    };
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    // Initial background sync if authenticated & online
    if (navigator.onLine && httpClient.getToken()) {
      syncNow();
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [loadMeta, syncNow]);

  return (
    <OfflineContext.Provider value={{ isOnline, syncing, lastSyncedAt, syncNow, clearOfflineData }}>
      {children}
    </OfflineContext.Provider>
  );
};

export const useOfflineSync = () => useContext(OfflineContext);

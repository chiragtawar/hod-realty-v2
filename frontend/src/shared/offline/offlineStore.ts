// Scoped IndexedDB offline cache for HOD Realty (Offline-Readable, Online-Write)
const DB_NAME = 'hod_realty_offline_db';
const DB_VERSION = 2;
const STORE_NAME = 'offline_kv';
export const OFFLINE_VALIDITY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface OfflineEnvelope<T = any> {
  key: string;
  namespace: string;
  schemaVersion?: number;
  data: T;
  syncedAt: number;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (event) => {
      const db = req.result;
      // Preserve existing offline_kv records safely across schema versions
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        store.createIndex('namespace', 'namespace', { unique: false });
      } else if (event.oldVersion < 2) {
        const store = req.transaction?.objectStore(STORE_NAME);
        if (store && !store.indexNames.contains('namespace')) {
          store.createIndex('namespace', 'namespace', { unique: false });
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function getActiveNamespace(): string {
  try {
    const rawUser = localStorage.getItem('hod_user');
    const rawOrg = localStorage.getItem('hod_org');
    const user = rawUser ? JSON.parse(rawUser) : null;
    const org = rawOrg ? JSON.parse(rawOrg) : null;
    const uid = user?.id || user?.email || 'anon';
    const oid = org?.id || user?.orgId || 'default';
    return `${oid}__${uid}`;
  } catch {
    return 'default__anon';
  }
}

export async function putOfflineItem<T>(subKey: string, data: T): Promise<void> {
  const ns = getActiveNamespace();
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put({
      key: `${ns}::${subKey}`,
      namespace: ns,
      data,
      syncedAt: Date.now(),
    } satisfies OfflineEnvelope<T>);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getOfflineItem<T>(subKey: string): Promise<OfflineEnvelope<T> | null> {
  const ns = getActiveNamespace();
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(`${ns}::${subKey}`);
    req.onsuccess = () => {
      const res = req.result as OfflineEnvelope<T> | undefined;
      if (!res) {
        resolve(null);
        return;
      }
      if (Date.now() - res.syncedAt > OFFLINE_VALIDITY_MS) {
        resolve(null);
        return;
      }
      resolve(res);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function clearOfflineNamespace(namespace?: string): Promise<void> {
  const ns = namespace || getActiveNamespace();
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const idx = store.index('namespace');
    const req = idx.openCursor(IDBKeyRange.only(ns));
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      }
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAllOfflineStorage(): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

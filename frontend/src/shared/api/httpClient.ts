import { getOfflineItem, putOfflineItem } from '@/shared/offline/offlineStore';

export const API_BASE =
  (import.meta as any).env?.VITE_API_BASE_URL || '/api';

class HttpClient {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('hod_auth_token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('hod_auth_token', token);
    } else {
      localStorage.removeItem('hod_auth_token');
    }
  }

  getToken(): string | null {
    return this.token || localStorage.getItem('hod_auth_token');
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const method = (options.method || 'GET').toUpperCase();
    const isRead = method === 'GET' && !endpoint.includes('/auth/');

    if (!isRead && typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error('You are offline. An active internet connection is required for this action.');
    }

    let response: Response;
    try {
      response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
      });
    } catch (networkErr) {
      if (isRead) {
        const cached = await getOfflineItem<T>(`api:${endpoint}`).catch(() => null);
        if (cached) {
          return cached.data;
        }
      }
      throw networkErr;
    }

    if (response.status === 401 && !endpoint.includes('/auth/login')) {
      localStorage.removeItem('hod_auth_token');
      localStorage.removeItem('hod_user');
      localStorage.removeItem('hod_org');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      throw new Error('Your session has expired. Please sign in again.');
    }

    if (!response.ok) {
      if (isRead && response.status >= 500) {
        const cached = await getOfflineItem<T>(`api:${endpoint}`).catch(() => null);
        if (cached) {
          return cached.data;
        }
      }
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || errorData.message || `Request failed: ${response.status}`);
    }

    const json = await response.json();
    const result = (json.data !== undefined ? json.data : json) as T;
    if (isRead) {
      putOfflineItem(`api:${endpoint}`, result).catch(() => {});
    }
    return result;
  }

  async downloadBlob(endpoint: string, fallbackFilename: string): Promise<{ blob: Blob; filename: string }> {
    const token = this.getToken();
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error(`Failed to download ${fallbackFilename}`);
    const disposition = res.headers.get('content-disposition') || '';
    let filename = fallbackFilename;
    const match = disposition.match(/filename="?([^";]+)"?/);
    if (match && match[1]) filename = match[1];
    const blob = await res.blob();
    return { blob, filename };
  }
}

export const httpClient = new HttpClient();

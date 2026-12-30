import { httpClient } from '@/shared/api/httpClient';
import { AuthResponse } from '@/shared/types';

export const authApi = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await httpClient.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    httpClient.setToken(res.token);
    return res;
  },

  async logout() {
    httpClient.setToken(null);
  },

  async sendOtp(identifier: string): Promise<{ success: boolean; message: string; cooldownSeconds: number; devCode?: string }> {
    return httpClient.request('/auth/otp/send', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    });
  },

  async verifyOtp(identifier: string, otp: string): Promise<AuthResponse> {
    const res = await httpClient.request<AuthResponse>('/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ identifier, otp }),
    });
    if (res.token) {
      httpClient.setToken(res.token);
    }
    return res;
  },

  async getHealth(): Promise<{ status: string }> {
    return httpClient.request('/health');
  },
};

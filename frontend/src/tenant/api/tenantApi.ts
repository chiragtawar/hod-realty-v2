import { httpClient } from '@/shared/api/httpClient';
import { MaintenanceComplaint } from '@/shared/types';
import {
  TenantDues,
  TenantMeterReading,
  TenantNotification,
  TenantPayment,
  TenantSummary,
} from '@/tenant/types';

export const tenantApi = {
  async getHomeSummary(): Promise<TenantSummary> {
    return httpClient.request<TenantSummary>('/tenant/home');
  },

  async getDues(): Promise<TenantDues> {
    return httpClient.request<TenantDues>('/tenant/dues');
  },

  async getHistory(): Promise<TenantPayment[]> {
    return httpClient.request<TenantPayment[]>('/tenant/history');
  },

  async getElectricity(): Promise<TenantMeterReading[]> {
    return httpClient.request<TenantMeterReading[]>('/tenant/electricity');
  },

  async getNotifications(): Promise<TenantNotification[]> {
    return httpClient.request<TenantNotification[]>('/tenant/notifications');
  },

  async getComplaints(): Promise<MaintenanceComplaint[]> {
    return httpClient.request<MaintenanceComplaint[]>('/tenant/complaints');
  },

  async submitComplaint(data: {
    title: string;
    description: string;
    category?: string;
    priority?: string;
  }): Promise<MaintenanceComplaint> {
    return httpClient.request<MaintenanceComplaint>('/tenant/complaints', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateAppearanceMode(appearanceMode: 'LIGHT' | 'DARK' | 'SYSTEM'): Promise<{ appearanceMode: string }> {
    return httpClient.request('/tenant/profile/appearance', {
      method: 'PUT',
      body: JSON.stringify({ appearanceMode }),
    });
  },
};

import { API_BASE, httpClient } from '@/shared/api/httpClient';
import { MaintenanceComplaint } from '@/shared/types';
import {
  AllocationPreviewResponse,
  Bill,
  CreatePropertyWithRoomsRequest,
  DashboardMetrics,
  DetailedRoomResponse,
  FullTenantProfileResponse,
  MeterReading,
  OperationalExpense,
  Payment,
  Property,
  Room,
  RoomCollectionContextResponse,
  RoomMeter,
  SubscriptionInfo,
  TeamMember,
  Tenant,
  TenantDocument,
  VacatePreviewResponse,
} from '@/owner/types';

export const ownerApi = {
  // Dashboard
  async getDashboardMetrics(params?: {
    mode?: 'MONTHLY' | 'YEARLY';
    month?: number;
    year?: number;
    range?: string;
  }): Promise<DashboardMetrics> {
    const qs = new URLSearchParams();
    if (params?.mode) qs.append('mode', params.mode);
    if (params?.month) qs.append('month', String(params.month));
    if (params?.year) qs.append('year', String(params.year));
    if (params?.range) qs.append('range', params.range);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    return httpClient.request<DashboardMetrics>(`/owner/dashboard${query}`);
  },

  // Properties
  async getProperties(): Promise<Property[]> {
    return httpClient.request<Property[]>('/owner/properties');
  },

  async createProperty(property: Partial<Property>): Promise<Property> {
    return httpClient.request<Property>('/owner/properties', {
      method: 'POST',
      body: JSON.stringify(property),
    });
  },

  async updateProperty(id: string, property: Partial<Property>): Promise<Property> {
    return httpClient.request<Property>(`/owner/properties/${id}`, {
      method: 'PUT',
      body: JSON.stringify(property),
    });
  },

  async createPropertyWithRooms(data: CreatePropertyWithRoomsRequest): Promise<{ property: Property; rooms: Room[] }> {
    return httpClient.request('/owner/properties/with-rooms', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Rooms
  async getRooms(propertyId?: string, showArchived = false): Promise<Room[]> {
    const params = new URLSearchParams();
    if (propertyId) params.append('propertyId', propertyId);
    if (showArchived) params.append('showArchived', 'true');
    const query = params.toString() ? `?${params.toString()}` : '';
    return httpClient.request<Room[]>(`/owner/rooms${query}`);
  },

  async getDetailedRoom(roomId: string): Promise<DetailedRoomResponse> {
    return httpClient.request<DetailedRoomResponse>(`/owner/rooms/${roomId}/details`);
  },

  async createRoom(room: Partial<Room>): Promise<Room> {
    return httpClient.request<Room>('/owner/rooms', {
      method: 'POST',
      body: JSON.stringify(room),
    });
  },

  async updateRoom(id: string, room: Partial<Room>): Promise<Room> {
    return httpClient.request<Room>(`/owner/rooms/${id}`, {
      method: 'PUT',
      body: JSON.stringify(room),
    });
  },

  async toggleArchiveRoom(id: string): Promise<Room> {
    return httpClient.request<Room>(`/owner/rooms/${id}/archive`, {
      method: 'PUT',
    });
  },

  async replaceRoomMeter(
    roomId: string,
    data: {
      finalReading: number;
      replacementDate?: string;
      replacementReason?: string;
      newMeterNumber: string;
      initialReading?: number;
      installationDate?: string;
    }
  ): Promise<RoomMeter[]> {
    return httpClient.request<RoomMeter[]>(`/owner/rooms/${roomId}/replace-meter`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Tenants
  async getTenants(status?: string, propertyId?: string, floor?: string): Promise<Tenant[]> {
    const params = new URLSearchParams();
    if (status && status !== 'ALL') params.append('status', status);
    if (propertyId) params.append('propertyId', propertyId);
    if (floor && floor !== 'ALL') params.append('floor', floor);
    const query = params.toString() ? `?${params.toString()}` : '';
    return httpClient.request<Tenant[]>(`/owner/tenants${query}`);
  },

  async getFullTenantProfile(tenantId: string): Promise<FullTenantProfileResponse> {
    return httpClient.request<FullTenantProfileResponse>(`/owner/tenants/${tenantId}/full-profile`);
  },

  async onboardTenant(tenant: Partial<Tenant>): Promise<Tenant> {
    return httpClient.request<Tenant>('/owner/tenants', {
      method: 'POST',
      body: JSON.stringify(tenant),
    });
  },

  async updateTenant(id: string, tenant: Partial<Tenant>): Promise<Tenant> {
    return httpClient.request<Tenant>(`/owner/tenants/${id}`, {
      method: 'PUT',
      body: JSON.stringify(tenant),
    });
  },

  async putTenantOnNotice(id: string): Promise<Tenant> {
    return httpClient.request<Tenant>(`/owner/tenants/${id}/notice`, {
      method: 'POST',
    });
  },

  async vacateTenant(id: string): Promise<Tenant> {
    return httpClient.request<Tenant>(`/owner/tenants/${id}/vacate`, {
      method: 'POST',
    });
  },

  async uploadTenantDocument(
    tenantId: string,
    data: { category: string; filename: string; contentType: string; fileBase64: string }
  ): Promise<TenantDocument> {
    return httpClient.request<TenantDocument>(`/owner/tenants/${tenantId}/documents`, {
      method: 'POST',
      body: JSON.stringify({
        name: data.filename,
        category: data.category,
        filename: data.filename,
        contentType: data.contentType,
        fileData: data.fileBase64,
        fileBase64: data.fileBase64,
      }),
    });
  },

  async downloadTenantDocument(tenantId: string, docId: string): Promise<{ blob: Blob; filename: string }> {
    return httpClient.downloadBlob(`/owner/tenants/${tenantId}/documents/${docId}`, 'tenant-document');
  },

  async deleteTenantDocument(tenantId: string, docId: string): Promise<{ success: boolean }> {
    return httpClient.request(`/owner/tenants/${tenantId}/documents/${docId}`, { method: 'DELETE' });
  },

  async previewVacate(
    tenantId: string,
    data: { moveOutDate: string; finalMeterReading?: number; damageDeduction?: number; deductionNotes?: string; prorateRent?: boolean }
  ): Promise<VacatePreviewResponse> {
    return httpClient.request<VacatePreviewResponse>(`/owner/tenants/${tenantId}/vacate-preview`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async confirmVacate(
    tenantId: string,
    data: { moveOutDate: string; finalMeterReading?: number; damageDeduction?: number; deductionNotes?: string; prorateRent?: boolean }
  ): Promise<{ message: string; tenant: Tenant; room: Room }> {
    return httpClient.request(`/owner/tenants/${tenantId}/vacate-confirm`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Bills
  async getBills(status?: string): Promise<Bill[]> {
    const query = status && status !== 'ALL' ? `?status=${encodeURIComponent(status)}` : '';
    return httpClient.request<Bill[]>(`/owner/bills${query}`);
  },

  async generateMonthlyBills(billingMonth?: string, dueDate?: string): Promise<Bill[]> {
    return httpClient.request<Bill[]>('/owner/bills/generate', {
      method: 'POST',
      body: JSON.stringify({ billingMonth, dueDate }),
    });
  },

  async getBill(id: string): Promise<Bill> {
    return httpClient.request<Bill>(`/owner/bills/${id}`);
  },

  // Collections & Payments
  async getPayments(): Promise<Payment[]> {
    return httpClient.request<Payment[]>('/owner/collections');
  },

  async getRoomCollectionContext(roomId: string): Promise<RoomCollectionContextResponse> {
    return httpClient.request<RoomCollectionContextResponse>(`/owner/collections/room-context/${roomId}`);
  },

  async previewAllocation(
    tenantIdOrPayload:
      | string
      | {
          roomId?: string;
          tenantId?: string;
          amount: number;
          allocationType?: string;
          advanceMonths?: string[];
          includeAdvanceMaintenance?: boolean;
          allocateExcessToElectricity?: boolean;
        },
    amountArg?: number
  ): Promise<AllocationPreviewResponse> {
    const body =
      typeof tenantIdOrPayload === 'string'
        ? { tenantId: tenantIdOrPayload, amount: amountArg }
        : tenantIdOrPayload;
    return httpClient.request<AllocationPreviewResponse>('/owner/collections/preview-allocation', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  async recordPayment(data: {
    tenantId: string;
    roomId?: string;
    amount: number;
    paymentMode: string;
    paymentDate?: string;
    referenceNumber?: string;
    notes?: string;
    floor?: string;
    idempotencyKey?: string;
    attachmentBase64?: string;
    attachmentFilename?: string;
    attachmentContentType?: string;
    confirmPhysicalMeterReading?: boolean;
    allocationType?: string;
    advanceMonths?: string[];
    includeAdvanceMaintenance?: boolean;
    allocateExcessToElectricity?: boolean;
  }): Promise<Payment> {
    return httpClient.request<Payment>('/owner/collections', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async reversePayment(paymentId: string, reason: string): Promise<Payment> {
    return httpClient.request<Payment>(`/owner/collections/${paymentId}/reverse`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  async downloadPaymentAttachment(paymentId: string): Promise<{ blob: Blob; filename: string }> {
    return httpClient.downloadBlob(`/owner/collections/${paymentId}/attachment`, 'payment-proof');
  },

  openReceipt(receiptOrId: string) {
    window.open(`${API_BASE}/owner/collections/${encodeURIComponent(receiptOrId)}/receipt`, '_blank');
  },

  // Meter Readings
  async getMeterReadings(roomId?: string): Promise<MeterReading[]> {
    const query = roomId ? `?roomId=${encodeURIComponent(roomId)}` : '';
    return httpClient.request<MeterReading[]>(`/owner/meter-readings${query}`);
  },

  async getPreviousReading(roomId: string): Promise<{
    roomId: string;
    roomNumber: string;
    propertyId: string;
    propertyName: string;
    tenantId?: string;
    tenantName?: string;
    previousReading: number;
    ratePerUnit: number;
  }> {
    return httpClient.request(`/owner/meter-readings/previous/${roomId}`);
  },

  async recordMeterReading(data: {
    roomId: string;
    currentReading: number;
    readingDate?: string;
    ratePerUnit?: number;
    meterCorrection?: boolean;
  }): Promise<MeterReading> {
    return httpClient.request<MeterReading>('/owner/meter-readings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Expenses
  async getExpenses(): Promise<OperationalExpense[]> {
    return httpClient.request<OperationalExpense[]>('/owner/expenses');
  },

  async addExpense(data: {
    propertyId?: string;
    category: string;
    amount: number;
    expenseDate?: string;
    description: string;
    paidTo?: string;
    paymentMode?: string;
  }): Promise<OperationalExpense> {
    return httpClient.request<OperationalExpense>('/owner/expenses', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Reports & Complaints
  async getBilledVsCollected(): Promise<Array<{ month: string; billed: number; collected: number }>> {
    return httpClient.request<DashboardMetrics>('/owner/reports/summary').then((d) => d.billedVsCollected || []);
  },

  async getComplaints(status?: string): Promise<MaintenanceComplaint[]> {
    const query = status && status !== 'ALL' ? `?status=${encodeURIComponent(status)}` : '';
    return httpClient.request<MaintenanceComplaint[]>(`/owner/reports/complaints${query}`);
  },

  // Subscriptions
  async getSubscription(): Promise<SubscriptionInfo> {
    return httpClient.request<SubscriptionInfo>('/owner/subscriptions');
  },

  async upgradeSubscription(plan: string): Promise<any> {
    return httpClient.request(`/owner/subscriptions/upgrade?plan=${encodeURIComponent(plan)}`, {
      method: 'POST',
    });
  },

  // Team
  async getTeam(): Promise<TeamMember[]> {
    return httpClient.request<TeamMember[]>('/owner/team');
  },

  async createTeamMember(data: {
    fullName: string;
    email: string;
    phone?: string;
    role: string;
    password?: string;
    permissions?: string[];
    sendInvite?: boolean;
    active?: boolean;
  }): Promise<TeamMember> {
    return httpClient.request<TeamMember>('/owner/team/members', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async resetTeamMemberPassword(userId: string, newPassword: string): Promise<{ message: string }> {
    return httpClient.request(`/owner/team/members/${userId}/password`, {
      method: 'PUT',
      body: JSON.stringify({ newPassword }),
    });
  },

  async updateTeamMemberStatus(userId: string, active: boolean): Promise<{ message: string }> {
    return httpClient.request(`/owner/team/members/${userId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ active }),
    });
  },

  async deleteTeamMember(userId: string): Promise<{ message: string }> {
    return httpClient.request(`/owner/team/members/${userId}`, {
      method: 'DELETE',
    });
  },

  // Theme Preferences
  async getThemePreference(): Promise<{ themeKey: string; appearanceMode: 'LIGHT' | 'DARK' | 'SYSTEM' }> {
    return httpClient.request('/owner/settings/theme');
  },

  async updateThemePreference(
    themeKey: string,
    appearanceMode: 'LIGHT' | 'DARK' | 'SYSTEM'
  ): Promise<{ themeKey: string; appearanceMode: 'LIGHT' | 'DARK' | 'SYSTEM' }> {
    return httpClient.request('/owner/settings/theme', {
      method: 'PUT',
      body: JSON.stringify({ themeKey, appearanceMode }),
    });
  },

  // Payment Calendar
  async getRoomPaymentCalendar(roomId: string, year: number): Promise<import('@/owner/types').PaymentCalendarResponse> {
    return httpClient.request(`/owner/rooms/${roomId}/payment-calendar?year=${year}`);
  },

  async getTenantPaymentCalendar(tenantId: string, year: number): Promise<import('@/owner/types').PaymentCalendarResponse> {
    return httpClient.request(`/owner/tenants/${tenantId}/payment-calendar?year=${year}`);
  },

  // Reports & Exports
  async generateReport(params: {
    reportType: string;
    from?: string;
    to?: string;
    propertyId?: string;
    floor?: string;
    roomId?: string;
    tenantId?: string;
    status?: string;
  }): Promise<any> {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, v);
    });
    return httpClient.request(`/owner/reports/generate?${qs.toString()}`);
  },

  async exportReport(params: {
    reportType: string;
    format: 'PDF' | 'EXCEL';
    from?: string;
    to?: string;
    propertyId?: string;
    floor?: string;
    roomId?: string;
    tenantId?: string;
    status?: string;
  }): Promise<{ blob: Blob; filename: string }> {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, v);
    });
    return httpClient.downloadBlob(
      `/owner/reports/export?${qs.toString()}`,
      `report.${params.format === 'EXCEL' ? 'xlsx' : 'pdf'}`
    );
  },

  async sendReportEmail(payload: {
    reportType: string;
    from?: string;
    to?: string;
    propertyId?: string;
    format: 'PDF' | 'EXCEL';
    recipientIds?: string[];
  }): Promise<any> {
    return httpClient.request('/owner/reports/send-email', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async listReportRecipients(): Promise<any[]> {
    return httpClient.request('/owner/reports/recipients');
  },

  async addReportRecipient(data: any): Promise<any> {
    return httpClient.request('/owner/reports/recipients', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async deleteReportRecipient(id: string): Promise<void> {
    return httpClient.request(`/owner/reports/recipients/${id}`, { method: 'DELETE' });
  },

  async listReportSchedules(): Promise<any[]> {
    return httpClient.request('/owner/report-schedules');
  },

  async createReportSchedule(data: any): Promise<any> {
    return httpClient.request('/owner/report-schedules', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateReportSchedule(id: string, data: any): Promise<any> {
    return httpClient.request(`/owner/report-schedules/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteReportSchedule(id: string): Promise<void> {
    return httpClient.request(`/owner/report-schedules/${id}`, { method: 'DELETE' });
  },

  async sendReportScheduleNow(id: string, recipientIds?: string[]): Promise<any> {
    return httpClient.request(`/owner/report-schedules/${id}/send-now`, {
      method: 'POST',
      body: JSON.stringify({ recipientIds: recipientIds || [] }),
    });
  },

  async listReportHistory(): Promise<any[]> {
    return httpClient.request('/owner/reports/history');
  },

  async retryReportExecution(id: string): Promise<any> {
    return httpClient.request(`/owner/reports/history/${id}/retry`, { method: 'POST' });
  },

  // Notifications & Reminders
  async getNotificationSettings(): Promise<any> {
    return httpClient.request('/owner/notifications/settings');
  },

  async updateNotificationSettings(data: any): Promise<any> {
    return httpClient.request('/owner/notifications/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async sendTestEmail(email: string): Promise<any> {
    return httpClient.request('/owner/notifications/test-email', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async runRemindersNow(): Promise<any> {
    return httpClient.request('/owner/notifications/run-reminders', { method: 'POST' });
  },

  async logManualShare(channel: 'WHATSAPP' | 'SMS', targetType: string, targetId: string): Promise<any> {
    return httpClient.request('/owner/notifications/manual-share', {
      method: 'POST',
      body: JSON.stringify({ channel, targetType, targetId }),
    });
  },

  // Web Push
  async getPushStatus(): Promise<{ configured: boolean; vapidPublicKey: string; subscribedDevices: number }> {
    return httpClient.request('/push/status');
  },

  async subscribePush(sub: { endpoint: string; p256dh: string; auth: string; deviceLabel: string }): Promise<any> {
    return httpClient.request('/push/subscribe', {
      method: 'POST',
      body: JSON.stringify(sub),
    });
  },

  async unsubscribePush(endpoint: string): Promise<void> {
    return httpClient.request(`/push/unsubscribe?endpoint=${encodeURIComponent(endpoint)}`, {
      method: 'DELETE',
    });
  },

  // Database Backup & Recovery
  async getBackupConfig(): Promise<any> {
    return httpClient.request('/owner/backup/config');
  },

  async updateBackupConfig(data: any): Promise<any> {
    return httpClient.request('/owner/backup/config', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async runBackupNow(): Promise<any> {
    return httpClient.request('/owner/backup/run', { method: 'POST' });
  },

  async getBackupHistory(): Promise<any[]> {
    return httpClient.request('/owner/backup/history');
  },

  async downloadLatestBackup(): Promise<{ blob: Blob; filename: string }> {
    return httpClient.downloadBlob('/owner/backup/latest/download', 'hod-realty-backup.archive.gz.enc');
  },

  async sendLatestBackup(): Promise<any> {
    return httpClient.request('/owner/backup/latest/send', { method: 'POST' });
  },
};

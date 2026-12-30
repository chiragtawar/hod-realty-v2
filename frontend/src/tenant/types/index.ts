export interface TenantSummary {
  tenantName: string;
  propertyName: string;
  propertyAddress: string;
  roomNumber: string;
  floor?: string;
  monthlyRent: number;
  totalDue: number;
  electricityMode: string;
  securityDeposit: number;
  moveInDate: string;
  landlordName: string;
  landlordPhone: string;
  landlordUpi: string;
  propertyThemeKey?: string;
  propertyLogoData?: string;
  appearanceMode?: 'LIGHT' | 'DARK' | 'SYSTEM';
  dueDate?: string;
  currentMeterReading?: number;
  paidThroughReading?: number;
  electricityUnitPrice?: number;
  latestElectricityAmount?: number;
  pendingElectricityAmount?: number;
  activeMeterNumber?: string;
}

export interface TenantDues {
  billingMonth: string;
  status: string;
  dueDate: string;
  totalDue: number;
  lineItems: Array<{
    description: string;
    amount: number;
  }>;
}

export interface TenantNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  type: string;
}

export interface TenantPayment {
  id: string;
  receiptNumber: string;
  tenantId?: string;
  tenantName?: string;
  propertyName?: string;
  roomNumber?: string;
  amount: number;
  rentAmount?: number;
  cleaningAmount?: number;
  waterAmount?: number;
  maintenanceAmount?: number;
  electricityAmount?: number;
  paymentMode?: string;
  paymentMethod?: string;
  referenceNumber?: string;
  paymentDate: string;
  status: string;
}

export interface TenantMeterReading {
  id: string;
  roomNumber?: string;
  meterNumber?: string;
  readingDate: string;
  previousReading: number;
  currentReading: number;
  unitsConsumed: number;
  ratePerUnit: number;
  totalAmount: number;
  billed: boolean;
}

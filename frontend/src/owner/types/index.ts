import { MaintenanceComplaint, UserRole } from '@/shared/types';

export interface Property {
  id: string;
  orgId: string;
  name: string;
  address: string;
  propertyType: 'PG' | 'SHOP' | 'FLAT' | 'INDEPENDENT_HOUSE';
  totalRooms: number;
  occupiedRooms: number;
  vacantRooms?: number;
  electricityRatePerUnit: number;
  cleaningCharges?: number;
  waterCharges?: number;
  defaultRentDueDay: number;
  floorsCount?: number;
  floorNames?: string[];
  floorConfigs?: FloorRoomConfig[];
  themeKey?: string;
  logoData?: string;
}

export interface Room {
  id: string;
  orgId: string;
  propertyId: string;
  propertyName?: string;
  roomNumber: string;
  floor?: string;
  roomType: 'SINGLE' | 'DOUBLE' | 'TRIPLE' | 'STUDIO' | '1BHK' | '2BHK' | '3BHK';
  monthlyRent: number;
  applicableRent?: number;
  latestMeterReading?: number;
  occupantsCount?: number;
  memberRentConfig?: Record<number, number>;
  occupied: boolean;
  archived: boolean;
  currentTenantId?: string;
  currentTenantName?: string;
}

export interface Tenant {
  id: string;
  orgId: string;
  propertyId: string;
  propertyName: string;
  roomId: string;
  roomNumber: string;
  floor?: string;
  fullName: string;
  phone: string;
  email?: string;
  startDate: string;
  monthlyRent: number;
  securityDeposit: number;
  outstandingBalance: number;
  status: 'ACTIVE' | 'NOTICE' | 'VACATED' | 'INACTIVE';
}

export interface Bill {
  id: string;
  orgId?: string;
  invoiceNumber?: string;
  tenantId?: string;
  tenantName: string;
  propertyId?: string;
  propertyName?: string;
  roomId?: string;
  roomNumber: string;
  month?: string;
  billingMonth?: string;
  rentAmount: number;
  electricityUnits: number;
  electricityRate?: number;
  electricityAmount: number;
  otherCharges: number;
  otherChargesDescription?: string;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  status: 'PAID' | 'PARTIAL' | 'OVERDUE' | 'PENDING' | 'DRAFT';
  dueDate: string;
}

export interface PaymentAllocationItem {
  chargeType: string;
  calculation: string;
  allocatedAmount: number;
  billId?: string;
  billInvoiceNumber?: string;
  notes?: string;
}

export interface Payment {
  id: string;
  receiptNumber: string;
  orgId?: string;
  tenantId: string;
  tenantName: string;
  propertyId?: string;
  propertyName?: string;
  roomId?: string;
  roomNumber: string;
  floor?: string;
  billId?: string;
  amount: number;
  paymentMode?: string;
  paymentMethod?: 'UPI' | 'CASH' | 'BANK_TRANSFER' | 'CHEQUE' | 'OTHER';
  referenceNumber?: string;
  paymentDate: string;
  notes?: string;
  recordedBy?: string;
  recordedByName?: string;
  attachmentFilename?: string;
  attachmentContentType?: string;
  hasAttachment?: boolean;
  allocations?: PaymentAllocationItem[];
  unallocatedCredit?: number;
  previousBalance?: number;
  remainingBalance?: number;
  isReversed?: boolean;
  reversalReason?: string;
  reversedAt?: string;
  reversedBy?: string;
  status: 'RECORDED' | 'BOUNCED' | 'REVERSED';
  rentAmount?: number;
  cleaningAmount?: number;
  waterAmount?: number;
  maintenanceAmount?: number;
  electricityAmount?: number;
  electricityUnitPrice?: number;
  electricityUnits?: number;
  previousElectricityReading?: number;
  calculatedNewReading?: number;
  physicalMeterConfirmed?: boolean;
}

export interface MeterReading {
  id: string;
  orgId?: string;
  propertyId?: string;
  propertyName?: string;
  roomId: string;
  roomNumber: string;
  tenantId?: string;
  tenantName?: string;
  readingDate: string;
  previousReading: number;
  currentReading: number;
  unitsConsumed: number;
  ratePerUnit: number;
  totalAmount: number;
  billed: boolean;
  billId?: string;
  meterId?: string;
  meterNumber?: string;
}

export interface OperationalExpense {
  id: string;
  orgId: string;
  propertyId?: string;
  propertyName?: string;
  category: 'REPAIRS' | 'ELECTRICITY_BILL' | 'WATER' | 'WIFI' | 'HOUSEKEEPING' | 'OTHER';
  amount: number;
  expenseDate: string;
  description: string;
  paidTo?: string;
}

export interface DashboardMetrics {
  month: string;
  mode?: 'MONTHLY' | 'YEARLY';
  periodLabel?: string;
  totalCollection?: number;
  totalOutstanding?: number;
  rentCollection?: number;
  electricityCollection?: number;
  maintenanceCollection?: number;
  totalExpenses?: number;
  netIncome?: number;
  collectedThisMonth: number;
  outstandingDues: number;
  pendingBillsCount: number;
  totalProperties?: number;
  totalRooms: number;
  occupiedRooms: number;
  vacantRooms: number;
  activeTenants?: number;
  occupancyPercentage: number;
  topOutstandingDues: Array<{
    tenantId: string;
    tenantName: string;
    phone: string;
    roomNumber: string;
    propertyName: string;
    amount: number;
    status: string;
  }>;
  billedVsCollected: Array<{
    month: string;
    billed: number;
    collected: number;
  }>;
  collectionVsOutstanding?: Array<{
    label: string;
    collected: number;
    outstanding: number;
  }>;
}

export interface SubscriptionInfo {
  plan: 'STARTER' | 'GROWTH' | 'PRO';
  roomQuota: number;
  roomsInUse: number;
  remainingSlots: number;
  active: boolean;
}

export interface TeamMember {
  id: string;
  orgId: string;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  active: boolean;
}

export interface AdvanceMonthAllocation {
  month: string;
  monthLabel: string;
  rentAmount: number;
  cleaningAmount: number;
  waterAmount: number;
  totalAmount: number;
}

export interface AllocationPreviewResponse {
  tenantId: string;
  tenantName: string;
  amount: number;
  amountReceived?: number;
  totalOutstanding: number;
  allocations: PaymentAllocationItem[];
  unallocatedCredit: number;
  remainingBalance: number;
  rentAmount?: number;
  cleaningAmount?: number;
  waterAmount?: number;
  maintenanceAmount?: number;
  electricityAmount?: number;
  electricityUnitPrice?: number;
  electricityUnits?: number;
  previousReading?: number;
  calculatedNewReading?: number;
  allocationType?: 'REGULAR' | 'ADVANCE_RENT' | 'ELECTRICITY_ONLY';
  advanceAmount?: number;
  remainingUnallocatedAmount?: number;
  advanceBreakup?: AdvanceMonthAllocation[];
}

export interface RoomCollectionContextResponse {
  roomId: string;
  roomNumber: string;
  floor: string;
  propertyId: string;
  propertyName: string;
  tenantId?: string;
  tenantName?: string;
  applicableMonthlyRent: number;
  cleaningCharges: number;
  waterCharges: number;
  electricityUnitPrice: number;
  currentElectricityReading: number;
  paidThroughReading: number;
  activeMeterNumber?: string;
  previousOutstanding: number;
  totalMaturedOutstanding: number;
  rentDueDay?: number;
}

export interface RoomMeter {
  id: string;
  orgId: string;
  propertyId: string;
  roomId: string;
  meterNumber: string;
  initialReading: number;
  currentReading: number;
  paidThroughReading: number;
  finalReading?: number;
  installationDate: string;
  replacementDate?: string;
  replacementReason?: string;
  unpaidElectricityAmount?: number;
  status: 'ACTIVE' | 'REPLACED';
}

export interface OccupancyHistoryItem {
  tenantId: string;
  tenantName: string;
  phone?: string;
  email?: string;
  moveInDate: string;
  moveOutDate: string;
  duration?: string;
  durationOfStay?: string;
  monthlyRent?: number;
  agreedRent?: number;
  totalBilled?: number;
  totalPaid?: number;
  outstandingAtMoveOut?: number;
  totalOutstandingAtMoveOut?: number;
  securityDeposit?: number;
  depositRefundStatus?: string;
  status?: string;
  isActive?: boolean;
  occupantsCount?: number;
}

export interface DetailedRoomResponse {
  room: Room;
  property?: Property;
  propertyName?: string;
  floor?: string;
  currentTenants?: Tenant[];
  occupancyStatus?: string;
  stayDuration?: string;
  activeTenancyStartDate?: string;
  activeAgreedRent?: number;
  currentOutstandingDues?: number;
  activeOutstandingDues?: number;
  occupancyHistory: OccupancyHistoryItem[];
  bills: Bill[];
  payments: Payment[];
  maintenanceRequests?: MaintenanceComplaint[];
  complaints?: MaintenanceComplaint[];
  meterReadings?: MeterReading[];
  meters?: RoomMeter[];
  activeMeter?: RoomMeter;
  totalCollectedTillDate?: number;
  lifetimeCollectionBreakup?: Record<string, number>;
}

export interface TenantDocument {
  id: string;
  category: string;
  filename: string;
  contentType: string;
  fileSize: number;
  uploadedAt: string;
  uploadedBy: string;
  verified: boolean;
}

export interface TenancyHistoryItem {
  roomId: string;
  roomNumber: string;
  propertyName: string;
  moveInDate: string;
  moveOutDate: string;
  duration: string;
  agreedRent: number;
  totalBilled: number;
  totalPaid: number;
  finalOutstanding: number;
  isActive: boolean;
}

export interface FullTenantProfileResponse {
  tenant: Tenant;
  room: Room;
  property: Property;
  documents: TenantDocument[];
  bills: Bill[];
  payments: Payment[];
  tenancyHistory: TenancyHistoryItem[];
  vacateSettlement?: any;
}

export interface VacatePreviewResponse {
  tenantId: string;
  tenantName: string;
  roomNumber: string;
  moveInDate: string;
  moveOutDate: string;
  totalDaysStayed: number;
  unpaidBillsTotal: number;
  proratedRentAmount: number;
  electricityCharge: number;
  electricityUnits: number;
  securityDeposit: number;
  damageDeduction: number;
  netRefundableDeposit: number;
  finalSettlementAmount: number;
  isOwnerPayable: boolean;
}

export interface FloorRoomConfig {
  floorNumber?: number;
  floorName: string;
  roomCount: number;
  prefix?: string;
  startNumber?: number;
  padding?: number;
  roomType?: string;
  defaultRent: number;
  customRoomNumbers?: string[];
}

export interface CreatePropertyWithRoomsRequest {
  name: string;
  address: string;
  propertyType: string;
  floorsCount: number;
  floorNames: string[];
  electricityRatePerUnit: number;
  cleaningCharges?: number;
  waterCharges?: number;
  defaultRentDueDay: number;
  floorConfigs: FloorRoomConfig[];
  themeKey?: string;
  logoData?: string;
}

export type CalendarMonthStatus =
  | 'PAID'
  | 'OUTSTANDING'
  | 'PARTIALLY_PAID'
  | 'ADVANCE_PAID'
  | 'UPCOMING'
  | 'VACANT';

export interface CalendarTransactionItem {
  paymentId: string;
  receiptNumber: string;
  paymentDate: string;
  amount: number;
  paymentMode: string;
  allocationType?: string;
  tenantName?: string;
  roomNumber?: string;
}

export interface CalendarOccupancyBreakup {
  tenantId: string;
  tenantName: string;
  roomNumber: string;
  moveInDate?: string;
  moveOutDate?: string;
  rentAmount: number;
  paidAmount: number;
  status: CalendarMonthStatus;
}

export interface CalendarMonthEntry {
  monthNumber: number;
  monthKey: string;
  monthLabel: string;
  shortLabel: string;
  status: CalendarMonthStatus;
  partialAdvance: boolean;
  baseRent: number;
  cleaningCharges: number;
  waterCharges: number;
  electricityCharges: number;
  otherCharges: number;
  totalPayable: number;
  paidAmount: number;
  advanceAdjusted: number;
  outstandingAmount: number;
  dueDate: string;
  paymentDates: string[];
  transactions: CalendarTransactionItem[];
  occupancies: CalendarOccupancyBreakup[];
}

export interface PaymentCalendarResponse {
  scope: 'ROOM' | 'TENANT';
  targetId: string;
  year: number;
  propertyId: string;
  propertyName: string;
  floor: string;
  roomId?: string;
  roomNumber?: string;
  tenantId?: string;
  tenantName?: string;
  monthlyRent: number;
  monthlyMaintenance: number;
  cleaningCharges: number;
  waterCharges: number;
  dueDay: number;
  totalRentAndCharges: number;
  totalPaid: number;
  totalMaturedOutstanding: number;
  futureAdvancePaid: number;
  months: CalendarMonthEntry[];
}

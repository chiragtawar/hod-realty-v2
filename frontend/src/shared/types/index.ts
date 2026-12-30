export type UserRole = 'OWNER' | 'MANAGER' | 'CARETAKER' | 'ACCOUNTANT' | 'TENANT';

export interface User {
  id: string;
  orgId: string;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  active: boolean;
}

export interface Organization {
  id: string;
  name: string;
  code: string;
  plan: 'STARTER' | 'GROWTH' | 'PRO';
  roomQuota: number;
  active: boolean;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: User;
  organization: Organization;
}

export interface MaintenanceComplaint {
  id: string;
  orgId: string;
  tenantId: string;
  tenantName: string;
  roomNumber: string;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
  updatedAt?: string;
}

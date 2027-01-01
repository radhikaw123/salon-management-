
export type CustomerStatus = 'new' | 'active' | 'vip' | 'inactive';

export interface Invoice {
  no: string;
  date: string;
  amount: number;
  paid: boolean;
}

export interface PastService {
  name: string;
  date: string;
  price: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  registered: string;
  staff: string;
  staffId?: string | null;
  staffRole?: string;
  status: CustomerStatus;
  lastVisit: string | null;
  lastVisitDaysAgo: number | null;
  visits: number;
  nextAppointment: string | null;
  services: PastService[];
  invoices: Invoice[];
  preferences: string;
  instructions: string;
  remarks: string;
}

export type CustomerInput = {
  name: string;
  phone: string;
  email: string;
  status: CustomerStatus;
  preferences: string;
  instructions: string;
  remarks: string;
};

export interface AssignableEmployee {
  id: string;
  name: string;
  role: string;
}

export const STATUS_LABEL: Record<CustomerStatus, string> = {
  new: 'NEW',
  active: 'ACTIVE',
  vip: 'VIP',
  inactive: 'INACTIVE',
};

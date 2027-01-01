
import { api } from '@/shared/services/api';

export type AppointmentCustomer = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  status?: string;
};

export type AppointmentEmployee = {
  id: string;
  name: string;
  role: 'STAFF' | 'RECEPTION';
  specialization?: string;
};

export type AppointmentServiceItem = {
  id: string;
  category: string;
  name: string;
  durationMins: number;
  bufferMins: number;
  price: number;
  assignedStaffIds: string[];
};

export type AppointmentCatalog = {
  customers: AppointmentCustomer[];
  services: AppointmentServiceItem[];
  employees: AppointmentEmployee[];
};

export type CreateAppointmentData = {
  customerId: string;
  serviceId: string;
  staffId: string;
  startTime: string;
  source?: 'APP' | 'PHONE' | 'WALK_IN';
  notes?: string;
  idempotencyKey?: string;
};

export const appointmentsService = {
  // Fetch customers, services and employees for booking.
  getCatalog: async (): Promise<AppointmentCatalog> => {
    const response = await api.get('/appointments/catalog');
    return response.data.data;
  },

  // Fetch appointments, optionally within a date range.
  getAll: async (from?: string, to?: string) => {
    const response = await api.get('/appointments', {
      params: { from, to },
    });

    return response.data.data.appointments;
  },

  // Create an appointment or walk-in.
  create: async (data: CreateAppointmentData) => {
    const response = await api.post('/appointments', data);

    return response.data.data.appointment;
  },

  // Update appointment status.
  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/appointments/${id}/status`, {
      status,
    });

    return response.data.data.appointment;
  },
};

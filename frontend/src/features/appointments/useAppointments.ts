import { useCallback, useEffect, useState } from 'react';
import {
  type Appointment,
  type AppointmentStatus,
} from './mock';
import {
  appointmentsService,
  type AppointmentCatalog,
} from './appointments.service';

const getDayOffset = (dateValue: string) => {
  const date = new Date(dateValue);
  const today = new Date();

  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const appointmentDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  return Math.round(
    (appointmentDay.getTime() - start.getTime()) / 86400000,
  );
};

const mapStatus = (status: string): AppointmentStatus => {
  switch (status) {
    case 'CHECKED_IN':
    case 'IN_PROGRESS':
      return 'checked_in';
    case 'COMPLETED':
      return 'completed';
    case 'CANCELLED':
    case 'NO_SHOW':
      return 'cancelled';
    default:
      return 'confirmed';
  }
};

const mapAppointment = (item: any): Appointment => {
  const start = new Date(item.startTime);
  const service = item.servicesSnapshot?.[0];

  return {
    id: String(item._id),
    dayOffset: getDayOffset(item.startTime),
    startMin: start.getHours() * 60 + start.getMinutes(),
    durationMin: service?.durationMins ?? 30,
    customer: item.customerId?.name ?? 'Unknown customer',
    phone: item.customerId?.phone ?? '',
    service: service?.name ?? 'Service',
    staff: item.staffId?.name ?? 'Unassigned',
    price: service?.price ?? 0,
    status: mapStatus(item.status),
    notes: item.notes ?? '',
  };
};

export function isSlotFree(
  items: Appointment[],
  staff: string,
  dayOffset: number,
  start: number,
  duration: number,
) {
  return !items.some(
    (appointment) =>
      appointment.staff === staff &&
      appointment.dayOffset === dayOffset &&
      appointment.status !== 'cancelled' &&
      appointment.startMin < start + duration &&
      start < appointment.startMin + appointment.durationMin,
  );
}

export function useAppointments() {
  const [items, setItems] = useState<Appointment[]>([]);
  const [catalog, setCatalog] = useState<AppointmentCatalog>({
    customers: [],
    services: [],
    employees: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const today = new Date();
      const from = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate(),
      );
      const to = new Date(from);
      to.setDate(to.getDate() + 7);

      const [catalogData, appointmentData] = await Promise.all([
        appointmentsService.getCatalog(),
        appointmentsService.getAll(from.toISOString(), to.toISOString()),
      ]);

      setCatalog(catalogData);
      setItems(appointmentData.map(mapAppointment));
    } catch (err: any) {
      setError(
        err?.response?.data?.message ??
          err?.message ??
          'Unable to load appointments',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const setStatus = useCallback(
    async (id: string, status: AppointmentStatus) => {
      try {
        const updated = await appointmentsService.updateStatus(id, status);
        setItems((previous) =>
          previous.map((item) =>
            item.id === id
              ? { ...item, status: mapStatus(updated.status) }
              : item,
          ),
        );
      } catch (err: any) {
        setError(
          err?.response?.data?.message ??
            'Unable to update appointment status',
        );
      }
    },
    [],
  );

  return {
    items,
    catalog,
    loading,
    error,
    setStatus,
    refresh: loadAppointments,
  };
}
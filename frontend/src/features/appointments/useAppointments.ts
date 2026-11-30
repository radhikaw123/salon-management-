import { useCallback, useState } from 'react';
import { initialAppointments, type Appointment, type AppointmentStatus } from './mock';

// true when the employee has no other booking that overlaps this time
export function isSlotFree(items: Appointment[], staff: string, dayOffset: number, start: number, duration: number) {
  return !items.some(
    (a) =>
      a.staff === staff &&
      a.dayOffset === dayOffset &&
      a.status !== 'cancelled' &&
      a.startMin < start + duration &&
      start < a.startMin + a.durationMin,
  );
}

// Local list for now. Swap the body for API calls later; the screen stays the same.
export function useAppointments() {
  const [items, setItems] = useState<Appointment[]>(initialAppointments);

  const setStatus = useCallback((id: string, status: AppointmentStatus) => {
    setItems((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  }, []);

  const add = useCallback((a: Omit<Appointment, 'id'>) => {
    setItems((prev) => [...prev, { ...a, id: `n${Date.now()}` }]);
  }, []);

  return { items, setStatus, add };
}

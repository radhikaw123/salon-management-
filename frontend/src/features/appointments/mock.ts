// Temporary mock data. Replace with API calls when the backend is ready.
export type AppointmentStatus = 'pending' | 'confirmed' | 'checked_in' | 'completed' | 'cancelled';

export interface Appointment {
  id: string;
  dayOffset: number; // 0 = today, 1 = tomorrow ...
  startMin: number;  // minutes after midnight
  durationMin: number;
  customer: string;
  phone: string;
  service: string;
  staff: string;
  price: number;
  status: AppointmentStatus;
  notes?: string; // customer notes, special requirements, remarks
}

export const receptionist = { name: 'Reception Desk', initials: 'RD' };

export const STAFF = [
  { name: 'Maya Ellis', role: 'Senior Colorist' },
  { name: 'Priya Sharma', role: 'Senior Stylist' },
  { name: 'Nora James', role: 'Skin Therapist' },
  { name: 'Leah Stone', role: 'Nail Artist' },
  { name: 'Aisha Khan', role: 'Makeup Artist' },
  { name: 'Rhea Patil', role: 'Spa Therapist' },
];

export const STAFF_NAMES = STAFF.map((s) => s.name);

// id, day, start, duration, customer, phone, service, staff, price, status
type Row = [string, number, number, number, string, string, string, string, number, AppointmentStatus];
const rows: Row[] = [
  ['a0', 0, 540, 90, 'Charlotte Evans', '+91 98200 77890', 'Blow-dry & Style', 'Nora James', 1500, 'completed'],
  ['a1', 0, 600, 150, 'Amelia Hart', '+91 98200 11234', 'Signature Balayage', 'Maya Ellis', 3800, 'checked_in'],
  ['a2', 0, 630, 60, 'Sophia Reed', '+91 98200 55678', 'Hydra-glow Facial', 'Nora James', 2200, 'checked_in'],
  ['a3', 0, 660, 45, 'Olivia Chen', '+91 98200 33456', 'Haircut & Styling', 'Priya Sharma', 800, 'confirmed'],
  ['a4', 0, 720, 60, 'Mia Thompson', '+91 98200 44567', 'Gel Manicure', 'Leah Stone', 1100, 'confirmed'],
  ['a5', 0, 840, 120, 'Kavya Rao', '+91 98200 65432', 'Global Colour', 'Maya Ellis', 3500, 'confirmed'],
  ['a6', 0, 840, 60, 'Emma Wilson', '+91 98200 76543', 'Party Makeup', 'Aisha Khan', 3500, 'pending'],
  ['a7', 0, 900, 60, 'Isha Verma', '+91 98200 87654', 'Head Spa', 'Rhea Patil', 1900, 'confirmed'],
  ['a8', 1, 660, 120, 'Riya Kapoor', '+91 98200 21234', 'Highlights', 'Maya Ellis', 4200, 'confirmed'],
  ['a9', 1, 900, 180, 'Sara Khan', '+91 98200 43456', 'Bridal Styling', 'Priya Sharma', 6500, 'pending'],
];

export const initialAppointments: Appointment[] = rows.map(
  ([id, dayOffset, startMin, durationMin, customer, phone, service, staff, price, status]) => ({
    id, dayOffset, startMin, durationMin, customer, phone, service, staff, price, status,
  }),
);
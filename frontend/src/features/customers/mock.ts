// Temporary mock data. Replace with API calls when the backend is ready.
export type CustomerStatus = 'new' | 'active' | 'vip' | 'inactive';

export interface Invoice { no: string; date: string; amount: number; paid: boolean }
export interface PastService { name: string; date: string; price: number }

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  registered: string;
  staff: string;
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

export const STATUS_LABEL: Record<CustomerStatus, string> = { new: 'NEW', active: 'ACTIVE', vip: 'VIP', inactive: 'INACTIVE' };

export const initialCustomers: Customer[] = [
  {
    id: 'c1', name: 'Amelia Hart', phone: '+91 98200 11234', email: 'amelia.h@example.com', registered: 'Mar 14, 2025',
    staff: 'Maya Ellis', status: 'vip', lastVisit: 'Today', lastVisitDaysAgo: 0, visits: 18, nextAppointment: 'Dec 3 · 10:00 AM',
    services: [
      { name: 'Signature Balayage', date: 'Today', price: 3800 },
      { name: 'Consultation & finish', date: 'Sep 3, 2026', price: 500 },
      { name: 'Toner & gloss', date: 'Jul 2, 2026', price: 1200 },
    ],
    invoices: [
      { no: 'INV-1042', date: 'Today', amount: 3800, paid: true },
      { no: 'INV-0987', date: 'Sep 3, 2026', amount: 500, paid: true },
    ],
    preferences: 'Cool, ashy tones.', instructions: 'Quiet appointment. Share at-home care advice after service.', remarks: 'Always pays by UPI.',
  },
  {
    id: 'c2', name: 'Sophia Reed', phone: '+91 98200 22345', email: 'sophia.r@example.com', registered: 'Jun 2, 2025',
    staff: 'Nora James', status: 'active', lastVisit: 'Oct 3, 2026', lastVisitDaysAgo: 58, visits: 11, nextAppointment: 'Today · 10:30 AM',
    services: [
      { name: 'Hydra-glow Facial', date: 'Oct 3, 2026', price: 2400 },
      { name: 'Gold Facial', date: 'Aug 12, 2026', price: 3200 },
    ],
    invoices: [
      { no: 'INV-1011', date: 'Oct 3, 2026', amount: 2400, paid: false },
      { no: 'INV-0954', date: 'Aug 12, 2026', amount: 3200, paid: true },
    ],
    preferences: 'Hydrating facials, no fragrance.', instructions: 'Sensitive skin. Patch test first.', remarks: 'Part payment pending from October.',
  },
  {
    id: 'c3', name: 'Olivia Chen', phone: '+91 98200 33456', email: 'olivia.c@example.com', registered: 'Aug 21, 2025',
    staff: 'Priya Sharma', status: 'active', lastVisit: 'Oct 22, 2026', lastVisitDaysAgo: 39, visits: 7, nextAppointment: 'Today · 11:00 AM',
    services: [
      { name: 'Haircut & Styling', date: 'Oct 22, 2026', price: 800 },
      { name: 'Keratin Treatment', date: 'Aug 30, 2026', price: 6000 },
    ],
    invoices: [{ no: 'INV-1019', date: 'Oct 22, 2026', amount: 800, paid: true }],
    preferences: 'Keep length, long blended layers.', instructions: 'Fragrance-sensitive. Use unscented products.', remarks: 'Consult before starting.',
  },
  {
    id: 'c4', name: 'Mia Thompson', phone: '+91 98200 44567', email: 'mia.t@example.com', registered: 'Feb 10, 2026',
    staff: 'Leah Stone', status: 'active', lastVisit: 'Sep 30, 2026', lastVisitDaysAgo: 61, visits: 4, nextAppointment: 'Today · 12:00 PM',
    services: [
      { name: 'Gel Manicure', date: 'Sep 30, 2026', price: 1100 },
      { name: 'Nail Extensions', date: 'Jul 18, 2026', price: 2200 },
    ],
    invoices: [{ no: 'INV-1002', date: 'Sep 30, 2026', amount: 1100, paid: false }],
    preferences: 'Gel nails, neutral shades.', instructions: 'Short nail length.', remarks: 'Prefers WhatsApp reminders.',
  },
  {
    id: 'c5', name: 'Emma Wilson', phone: '+91 98200 55678', email: 'emma.w@example.com', registered: 'Oct 12, 2026',
    staff: 'Aisha Khan', status: 'new', lastVisit: 'Nov 2, 2026', lastVisitDaysAgo: 28, visits: 2, nextAppointment: 'Today · 2:00 PM',
    services: [{ name: 'Party Makeup', date: 'Nov 2, 2026', price: 3500 }],
    invoices: [{ no: 'INV-1033', date: 'Nov 2, 2026', amount: 3500, paid: true }],
    preferences: 'Natural, dewy finish.', instructions: 'None.', remarks: 'Referred by Amelia Hart.',
  },
  {
    id: 'c6', name: 'Kavya Rao', phone: '+91 98200 77890', email: 'kavya.r@example.com', registered: 'Jan 19, 2025',
    staff: 'Maya Ellis', status: 'active', lastVisit: 'Nov 5, 2026', lastVisitDaysAgo: 25, visits: 9, nextAppointment: 'Today · 2:00 PM',
    services: [
      { name: 'Global Colour', date: 'Nov 5, 2026', price: 3500 },
      { name: 'Haircut & Styling', date: 'Sep 10, 2026', price: 800 },
    ],
    invoices: [{ no: 'INV-1036', date: 'Nov 5, 2026', amount: 3500, paid: true }],
    preferences: 'Deep chocolate tones.', instructions: 'Allergic to ammonia dyes.', remarks: 'Books every 8 weeks.',
  },
  {
    id: 'c7', name: 'Zoya Ali', phone: '+91 98200 88901', email: 'zoya.a@example.com', registered: 'Nov 10, 2026',
    staff: 'Aisha Khan', status: 'new', lastVisit: null, lastVisitDaysAgo: null, visits: 0, nextAppointment: 'Tomorrow · 11:00 AM',
    services: [], invoices: [],
    preferences: 'Bridal look, soft glam.', instructions: 'Wedding on 12 December.', remarks: 'Advance payment received.',
  },
  {
    id: 'c8', name: 'Tara Singh', phone: '+91 98200 99012', email: 'tara.s@example.com', registered: 'Nov 5, 2024',
    staff: 'Leah Stone', status: 'inactive', lastVisit: 'May 20, 2026', lastVisitDaysAgo: 194, visits: 3, nextAppointment: null,
    services: [{ name: 'Gel Manicure', date: 'May 20, 2026', price: 1100 }],
    invoices: [{ no: 'INV-0801', date: 'May 20, 2026', amount: 1100, paid: true }],
    preferences: 'Bold, glossy colours.', instructions: 'None.', remarks: 'No visit for 6 months. Send an offer.',
  },
];

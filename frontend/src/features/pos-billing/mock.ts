// Temporary mock data. Replace with API calls when the backend is ready.
export type PayMethod = 'Cash' | 'UPI' | 'Card' | 'Other';
export const PAY_METHODS: PayMethod[] = ['Cash', 'UPI', 'Card', 'Other'];

// a finished service that is waiting to be paid
export interface Bill {
  id: string;
  customer: string;
  phone: string;
  service: string;
  staff: string;
  amount: number;
}

export interface Invoice {
  id: string;
  number: string;
  customer: string;
  phone: string;
  service: string;
  staff: string;
  amount: number;
  method: PayMethod;
  daysAgo: number; // 0 = today
  startMin: number; // time paid, minutes after midnight
}

export const initialBills: Bill[] = [
  { id: 'b1', customer: 'Amelia Hart', phone: '+91 98200 11234', service: 'Signature Balayage', staff: 'Maya Ellis', amount: 3800 },
  { id: 'b2', customer: 'Sophia Reed', phone: '+91 98200 55678', service: 'Hydra-glow Facial', staff: 'Nora James', amount: 2400 },
  { id: 'b3', customer: 'Mia Thompson', phone: '+91 98200 44567', service: 'Gel Manicure', staff: 'Leah Stone', amount: 1100 },
  { id: 'b4', customer: 'Isha Verma', phone: '+91 98200 87654', service: 'Head Spa', staff: 'Rhea Patil', amount: 1758 },
];

export const initialInvoices: Invoice[] = [
  { id: 'i1', number: 'INV-1042', customer: 'Charlotte Evans', phone: '+91 98200 77890', service: 'Blow-dry & Style', staff: 'Nora James', amount: 1500, method: 'Cash', daysAgo: 0, startMin: 640 },
  { id: 'i2', number: 'INV-1041', customer: 'Riya Kapoor', phone: '+91 98200 21234', service: 'Highlights', staff: 'Maya Ellis', amount: 3200, method: 'Card', daysAgo: 0, startMin: 595 },
  { id: 'i3', number: 'INV-1040', customer: 'Priya Nair', phone: '+91 98200 88901', service: 'Keratin Treatment', staff: 'Priya Sharma', amount: 1672, method: 'UPI', daysAgo: 0, startMin: 550 },
  { id: 'i4', number: 'INV-1039', customer: 'Sara Khan', phone: '+91 98200 43456', service: 'Bridal Styling', staff: 'Priya Sharma', amount: 6500, method: 'UPI', daysAgo: 1, startMin: 1040 },
  { id: 'i5', number: 'INV-1038', customer: 'Olivia Chen', phone: '+91 98200 33456', service: 'Cut & Treatment', staff: 'Priya Sharma', amount: 2400, method: 'Cash', daysAgo: 2, startMin: 785 },
];

// Temporary catalog. Prices are set by the owner and are read-only for reception.
export interface ServiceItem {
  name: string;
  durationMin: number;
  price: number;
}

export const CATEGORIES = ['Hair', 'Skin & Facial', 'Nails', 'Makeup', 'Lashes & Brows', 'Spa & Body'];

export const SERVICES_BY_CATEGORY: Record<string, ServiceItem[]> = {
  Hair: [
    { name: 'Haircut & Styling', durationMin: 45, price: 800 },
    { name: 'Global Colour', durationMin: 120, price: 3500 },
    { name: 'Signature Balayage', durationMin: 150, price: 3800 },
    { name: 'Keratin Treatment', durationMin: 180, price: 6000 },
  ],
  'Skin & Facial': [
    { name: 'Hydra-glow Facial', durationMin: 60, price: 2400 },
    { name: 'Gold Facial', durationMin: 75, price: 3200 },
  ],
  Nails: [
    { name: 'Gel Manicure', durationMin: 60, price: 1100 },
    { name: 'Nail Extensions', durationMin: 90, price: 2200 },
  ],
  Makeup: [
    { name: 'Party Makeup', durationMin: 60, price: 3500 },
    { name: 'Bridal Makeup', durationMin: 120, price: 9500 },
  ],
  'Lashes & Brows': [
    { name: 'Lash Lift & Tint', durationMin: 60, price: 1700 },
    { name: 'Brow Shaping', durationMin: 30, price: 500 },
  ],
  'Spa & Body': [
    { name: 'Head Spa', durationMin: 60, price: 1900 },
    { name: 'Body Massage', durationMin: 60, price: 2800 },
  ],
};

// which categories each employee performs
export const STAFF_CATEGORIES: Record<string, string[]> = {
  'Maya Ellis': ['Hair'],
  'Priya Sharma': ['Hair'],
  'Nora James': ['Skin & Facial', 'Spa & Body'],
  'Leah Stone': ['Nails'],
  'Aisha Khan': ['Makeup', 'Lashes & Brows'],
  'Rhea Patil': ['Spa & Body', 'Skin & Facial'],
};

export const RECENT_CUSTOMERS = [
  { name: 'Amelia Hart', phone: '+91 98200 11234' },
  { name: 'Sophia Reed', phone: '+91 98200 55678' },
  { name: 'Olivia Chen', phone: '+91 98200 33456' },
  { name: 'Mia Thompson', phone: '+91 98200 44567' },
  { name: 'Kavya Rao', phone: '+91 98200 65432' },
];

export const OPEN_MIN = 600; // 10:00 AM
export const CLOSE_MIN = 1140; // 7:00 PM

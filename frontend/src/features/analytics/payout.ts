export interface Payout {
  id: string;
  name: string;
  initials: string;
  total: number;          // payout for a full month (base + commission)
  commissionPct: number;
  commissionAmount: number; // part of the monthly total that is commission
}

export const STAFF_PAYOUTS: Payout[] = [
  { id: '1', name: 'Maya Ellis', total: 43000, commissionPct: 20, commissionAmount: 18000, initials: 'ME' },
  { id: '2', name: 'Nora James', total: 34500, commissionPct: 18, commissionAmount: 13500, initials: 'NJ' },
  { id: '3', name: 'Leah Stone', total: 36200, commissionPct: 22, commissionAmount: 16200, initials: 'LS' },
];

const DAY = 86400000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// whole days in the range, both ends included
export const daysBetween = (from: Date, to: Date) =>
  Math.max(1, Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY) + 1);

// monthly payout scaled to the days in the range (30 day month)
export const payoutFor = (p: Payout, days: number) => Math.round((p.total * days) / 30);

// Revenue figures for the month (replace with API data later)
export interface RevenueData {
  service: number;   // from billing, read-only
  retail: number;    // editable
  discounts: number; // from billing, read-only
  refunds: number;   // editable
}

export const DEFAULT_REVENUE: RevenueData = {
  service: 420000,
  retail: 95000,
  discounts: 18200,
  refunds: 10600,
};

// Gross revenue = Service Revenue + Retail Revenue - Discounts - Refunds
export const netRevenue = (r: RevenueData) => r.service + r.retail - r.discounts - r.refunds;

// Effective commission rate = Total Commission / Total Commissionable Revenue x 100
export const effectiveCommissionRate = (commission: number, revenue: number) =>
  revenue > 0 ? (commission / revenue) * 100 : 0;

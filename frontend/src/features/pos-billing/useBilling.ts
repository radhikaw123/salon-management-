import { useCallback, useState } from 'react';
import { initialBills, initialInvoices, type Bill, type Invoice, type PayMethod } from './mock';

// Local lists for now. Swap the bodies for API calls later; the screen stays the same.
export function useBilling() {
  const [bills, setBills] = useState<Bill[]>(initialBills);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);

  // paying a bill removes it from pending and creates a paid invoice
    // paying a bill removes it from pending and creates a paid invoice (extras = additional services added at checkout)
  const checkout = useCallback(
        (bill: Bill, method: PayMethod, extras: { name: string; price: number }[] = [], finalAmount: number = bill.amount): Invoice => {
      const last = Math.max(1000, ...invoices.map((i) => Number(i.number.slice(4)) || 0));
      const now = new Date();
      const invoice: Invoice = {
        id: `i${Date.now()}`,
        number: `INV-${last + 1}`,
        customer: bill.customer,
        phone: bill.phone,
        service: [bill.service, ...extras.map((e) => e.name)].join(' + '),
        staff: bill.staff,
        amount: finalAmount,
        method,
        daysAgo: 0,
        startMin: now.getHours() * 60 + now.getMinutes(),
      };
      setBills((prev) => prev.filter((b) => b.id !== bill.id));
      setInvoices((prev) => [invoice, ...prev]);
      return invoice;
    },
    [invoices],
  ); 

  const addBill = useCallback((bill: Omit<Bill, 'id'>) => {
    setBills((prev) => [{ ...bill, id: `b${Date.now()}` }, ...prev]);
  }, []);

  return { bills, invoices, checkout, addBill };
}

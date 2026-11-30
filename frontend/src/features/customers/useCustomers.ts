import { useCallback, useState } from 'react';
import { initialCustomers, type Customer } from './mock';

export function useCustomers() {
  const [items, setItems] = useState<Customer[]>(initialCustomers);

  const add = useCallback((customer: Omit<Customer, 'id'>) => {
    setItems((previous) => [{ ...customer, id: `c${Date.now()}` }, ...previous]);
  }, []);

  const update = useCallback((id: string, patch: Partial<Customer>) => {
    setItems((previous) => previous.map((customer) => (customer.id === id ? { ...customer, ...patch } : customer)));
  }, []);

  return { items, add, update };
}

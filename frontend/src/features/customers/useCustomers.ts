
import { useCallback, useEffect, useState } from 'react';
import { customersService } from './customers.service';
import type { Customer, CustomerInput, AssignableEmployee } from './mock';

export function useCustomers() {
  const [items, setItems] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<AssignableEmployee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const customers = await customersService.getAll();
      setItems(customers);
    } catch (err: any) {
      setError(
        err?.response?.data?.message || 'Unable to load customers.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadEmployees = useCallback(async () => {
    try {
      const result = await customersService.getEmployees();
      setEmployees(result);
    } catch {
      setEmployees([]);
    }
  }, []);

  useEffect(() => {
    refresh();
    loadEmployees();
  }, [refresh, loadEmployees]);

  const add = useCallback(async (customer: CustomerInput) => {
    const created = await customersService.create(customer);
    setItems(previous => [created, ...previous]);
    return created;
  }, []);

  const update = useCallback(async (id: string, customer: CustomerInput) => {
    const updated = await customersService.update(id, customer);
    setItems(previous =>
      previous.map(item => item.id === id ? updated : item)
    );
    return updated;
  }, []);

  return {
    items,
    employees,
    loading,
    error,
    refresh,
    add,
    update,
  };
}

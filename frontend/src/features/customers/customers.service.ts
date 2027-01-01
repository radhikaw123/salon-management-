
import { api } from '@/shared/services/api';
import type { Customer, CustomerInput, AssignableEmployee } from './mock';

export const customersService = {
  getAll: async (): Promise<Customer[]> => {
    const response = await api.get('/customers');
    return response.data.data.customers;
  },

  getEmployees: async (): Promise<AssignableEmployee[]> => {
    const response = await api.get('/customers/employees');
    return response.data.data.employees;
  },

  create: async (data: CustomerInput): Promise<Customer> => {
    const response = await api.post('/customers', data);
    return response.data.data.customer;
  },

  update: async (id: string, data: CustomerInput): Promise<Customer> => {
    const response = await api.patch(`/customers/${id}`, data);
    return response.data.data.customer;
  },
};

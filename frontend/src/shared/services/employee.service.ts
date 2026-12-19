import { api } from './api';

export type EmployeeRole = 'RECEPTION' | 'STAFF';
export interface Employee {
  id: string;
  name: string;
  role: EmployeeRole;
  specialization?: string;
  phone: string;
  email: string;
  loginId: string;
  workingShift: string;
  commissionPct: number;
  monthlyIncome: number;
  isActive: boolean;
}

export interface EmployeeInput {
  name: string;
  role: EmployeeRole;
  specialization?: string;
  phone: string;
  email: string;
  loginId: string;
  password?: string;
  workingShift?: string;
  commissionPct?: number;
  monthlyIncome?: number;
  isActive?: boolean;
}

export const listEmployees = async (): Promise<Employee[]> =>
  (await api.get('/employees')).data.data.employees;

export const createEmployee = async (
  input: EmployeeInput & { password: string }
): Promise<Employee> =>
  (await api.post('/employees', input)).data.data.employee;

export const updateEmployee = async (
  id: string,
  input: Partial<EmployeeInput>
): Promise<Employee> =>
  (await api.patch(`/employees/${id}`, input)).data.data.employee;

export const deleteEmployee = async (id: string) => {
  await api.delete(`/employees/${id}`);
};
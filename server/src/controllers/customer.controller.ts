import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Customer, type CustomerStatus } from '../modules/customers/customer.model';
import { Employee } from '../modules/staff/employee.model';
import { AppError } from '../utils/appError';
import type { AuthedRequest } from '../middlewares/session.middleware';

const ALLOWED_STATUSES: CustomerStatus[] = ['new', 'active', 'vip', 'inactive'];
const digitsOnly = (value: string) => value.replace(/\D/g, '');
const isDuplicate = (err: unknown) =>
  typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000;

function requireDeskRole(req: AuthedRequest) {
  const role = req.auth!.role;
  if (role !== 'OWNER' && role !== 'RECEPTION') {
    throw new AppError('Only owner or reception can manage customers', 403);
  }
}

function formatCustomer(doc: any) {
  const emp = doc.assignedEmployee;
  const created = doc.createdAt ? new Date(doc.createdAt) : new Date();
  const lastVisitDate = doc.lastVisit ? new Date(doc.lastVisit) : null;
  const lastVisitDaysAgo = lastVisitDate
    ? Math.floor((Date.now() - lastVisitDate.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  return {
    id: String(doc._id),
    name: doc.name,
    phone: doc.phone,
    email: doc.email || '',
    staffId: emp ? String(emp._id ?? emp) : null,
    staff: emp?.name ?? '',
    staffRole: emp?.specialization || emp?.role || '',
    status: doc.status as CustomerStatus,
    preferences: doc.preferences || '',
    instructions: doc.instructions || '',
    remarks: doc.remarks || '',
    registered: created.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    lastVisit: lastVisitDate
      ? lastVisitDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : null,
    lastVisitDaysAgo,
    visits: doc.visits ?? 0,
    nextAppointment: null,
    services: [],
    invoices: [],
  };
}

// GET /api/customers/employees — populates "ALLOCATION & STATUS" in Add Customer
export const listAssignableEmployees = async (
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    requireDeskRole(req);
    const { salonId } = req.auth!;

    // Add `role: 'STAFF'` below if you want to exclude RECEPTION accounts from the chips
   const employees = await Employee.find({
  salonId,
  isActive: true,
  role: 'STAFF',
})
  .select('name role specialization')
  .sort({ name: 1 })
  .lean();

    res.json({
      success: true,
      data: {
        employees: employees.map((e) => ({
          id: String(e._id),
          name: e.name,
          role: e.specialization?.trim() || (e.role === 'RECEPTION' ? 'Reception' : 'Staff'),
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/customers — list customers (OWNER/RECEPTION see all; STAFF sees assigned only)
export const listCustomers = async (
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { salonId, userId, role } = req.auth!;
    const { q, status, staffId } = req.query as Record<string, string | undefined>;

    const filter: Record<string, any> = { salonId };

    if (role === 'STAFF') {
      filter.assignedEmployee = userId;
    } else if (staffId && mongoose.isValidObjectId(staffId)) {
      filter.assignedEmployee = staffId;
    }

    if (status && ALLOWED_STATUSES.includes(status as CustomerStatus)) {
      filter.status = status;
    }

    if (q?.trim()) {
      const term = q.trim();
      const qDigits = digitsOnly(term);
      filter.$or = [
        { name: { $regex: term, $options: 'i' } },
        ...(qDigits ? [{ phoneDigits: { $regex: qDigits } }] : []),
      ];
    }

    const docs = await Customer.find(filter)
      .populate('assignedEmployee', 'name role specialization')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: { customers: docs.map(formatCustomer) },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/customers — create customer from CustomerFormSheet
export const createCustomer = async (
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    requireDeskRole(req);
    const { salonId } = req.auth!;
    const {
      name,
      phone,
      email = '',
      status = 'new',
      preferences = '',
      instructions = '',
      remarks = '',
    } = req.body;

    if (!name?.trim()) throw new AppError('Enter the customer’s full name.', 400);

    const cleanPhone = String(phone ?? '').trim();
    const phoneDigits = digitsOnly(cleanPhone);
    if (phoneDigits.length < 8) throw new AppError('Enter a valid phone number.', 400);

    if (!ALLOWED_STATUSES.includes(status)) {
      throw new AppError('Invalid customer status.', 400);
    }

    if (await Customer.exists({ salonId, phoneDigits })) {
      throw new AppError('This phone number already exists in the customer database.', 409);
    }


    const created = await Customer.create({
      salonId,
      name: name.trim(),
      phone: cleanPhone,
      phoneDigits,
      email: String(email).trim().toLowerCase(),
      assignedEmployee: null,
      status,
      preferences: String(preferences).trim(),
      instructions: String(instructions).trim(),
      remarks: String(remarks).trim(),
    });

    await created.populate('assignedEmployee', 'name role specialization');

    res.status(201).json({
      success: true,
      data: { customer: formatCustomer(created) },
    });
  } catch (error) {
    if (isDuplicate(error)) {
      return next(new AppError('This phone number already exists in the customer database.', 409));
    }
    next(error);
  }
};

// PATCH /api/customers/:id — update customer from CustomerFormSheet (Edit mode)
export const updateCustomer = async (
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    requireDeskRole(req);
    const { salonId } = req.auth!;
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Customer not found.', 404);
    }

    const customer = await Customer.findOne({ _id: id, salonId });
    if (!customer) throw new AppError('Customer not found.', 404);

    const {
      name,
      phone,
      email,
      status,
      preferences,
      instructions,
      remarks,
    } = req.body;

    if (name !== undefined) {
      if (!String(name).trim()) throw new AppError('Enter the customer’s full name.', 400);
      customer.name = String(name).trim();
    }

    if (phone !== undefined) {
      const cleanPhone = String(phone).trim();
      const phoneDigits = digitsOnly(cleanPhone);
      if (phoneDigits.length < 8) throw new AppError('Enter a valid phone number.', 400);

      const duplicate = await Customer.exists({
        salonId,
        phoneDigits,
        _id: { $ne: customer._id },
      });
      if (duplicate) {
        throw new AppError('This phone number already exists in the customer database.', 409);
      }

      customer.phone = cleanPhone;
      customer.phoneDigits = phoneDigits;
    }

    if (email !== undefined) customer.email = String(email).trim().toLowerCase();

    

    if (status !== undefined) {
      if (!ALLOWED_STATUSES.includes(status)) {
        throw new AppError('Invalid customer status.', 400);
      }
      customer.status = status;
    }

    if (preferences !== undefined) customer.preferences = String(preferences).trim();
    if (instructions !== undefined) customer.instructions = String(instructions).trim();
    if (remarks !== undefined) customer.remarks = String(remarks).trim();

    await customer.save();
    await customer.populate('assignedEmployee', 'name role specialization');

    res.json({
      success: true,
      data: { customer: formatCustomer(customer) },
    });
  } catch (error) {
    if (isDuplicate(error)) {
      return next(new AppError('This phone number already exists in the customer database.', 409));
    }
    next(error);
  }
};
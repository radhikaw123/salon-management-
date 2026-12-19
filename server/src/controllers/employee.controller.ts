import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Employee, type IEmployee } from '../modules/staff/employee.model';
import { AppError } from '../utils/appError';
import type { OwnerRequest } from '../middlewares/ownerAuth.middleware';

const LOGIN_ID = /^[a-z0-9._-]{3,40}$/;

const toDto = (e: IEmployee) => ({
  id: String(e._id),
  name: e.name,
  role: e.role,
  specialization: e.specialization ?? '',
  phone: e.phone,
  email: e.email,
  loginId: e.loginId,
  workingShift: e.workingShift,
  commissionPct: e.commissionPct,
  monthlyIncome: e.monthlyIncome ?? 0,
  isActive: e.isActive,
});

const isDuplicate = (err: unknown) =>
  typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000;

export const createEmployee = async (req: OwnerRequest, res: Response, next: NextFunction) => {
  try {
    const { name, role, specialization, phone, email, loginId, password, workingShift, commissionPct,  monthlyIncome  } = req.body;
    const salary = monthlyIncome === undefined ? 0 : monthlyIncome;

if (
  typeof salary !== 'number' ||
  !Number.isFinite(salary) ||
  salary < 0
) {
  throw new AppError('Monthly salary must be a non-negative number', 400);
}
    if (!name?.trim() || !phone?.trim() || !email?.trim() || !loginId?.trim()) {
      throw new AppError('Name, phone, email and login ID are required', 400);
    }
    if (role !== 'RECEPTION' && role !== 'STAFF') throw new AppError('Role must be RECEPTION or STAFF', 400);
    if (typeof password !== 'string' || password.length < 8) {
      throw new AppError('Password must be at least 8 characters', 400);
    }
    const id = String(loginId).trim().toLowerCase();

if (!LOGIN_ID.test(id)) {
  throw new AppError(
    'Login ID can use letters, numbers, dot, dash and underscore (3 to 40 characters)',
    400
  );
}

if (await Employee.exists({ loginId: id })) {
  throw new AppError('This login ID is already taken', 409);
}
    const employee = await Employee.create({
      salonId: req.owner!.salonId,
      name: name.trim(),
      role,
      specialization: typeof specialization === 'string' ? specialization.trim() : undefined,
      phone: phone.trim(),
      email: String(email).trim().toLowerCase(),
      loginId: id,
      passwordHash: await bcrypt.hash(password, 12),
      workingShift: typeof workingShift === 'string' && workingShift.trim() ? workingShift.trim() : undefined,
      commissionPct: typeof commissionPct === 'number' && commissionPct >= 0 && commissionPct <= 100 ? commissionPct : undefined,
      monthlyIncome: salary,
    });

    res.status(201).json({ success: true, data: { employee: toDto(employee) } });
  } catch (error) {
    if (isDuplicate(error)) return next(new AppError('This login ID is already taken', 409));
    next(error);
  }
};

export const listEmployees = async (req: OwnerRequest, res: Response, next: NextFunction) => {
  try {
    const list = await Employee.find({
  salonId: req.owner!.salonId,
  isActive: true,
}).sort({ createdAt: -1 });
    res.json({ success: true, data: { employees: list.map(toDto) } });
  } catch (error) {
    next(error);
  }
};

export const updateEmployee = async (req: OwnerRequest, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) throw new AppError('Employee not found', 404);
    const employee = await Employee.findOne({ _id: id, salonId: req.owner!.salonId });
    if (!employee) throw new AppError('Employee not found', 404);

    const b = req.body;
    if (typeof b.name === 'string' && b.name.trim()) employee.name = b.name.trim();
    if (b.role === 'RECEPTION' || b.role === 'STAFF') employee.role = b.role;
    if (typeof b.specialization === 'string') employee.specialization = b.specialization.trim();
    if (typeof b.phone === 'string' && b.phone.trim()) employee.phone = b.phone.trim();
    if (typeof b.email === 'string' && b.email.trim()) employee.email = b.email.trim().toLowerCase();
    if (typeof b.workingShift === 'string' && b.workingShift.trim()) employee.workingShift = b.workingShift.trim();
    if (typeof b.commissionPct === 'number' && b.commissionPct >= 0 && b.commissionPct <= 100) {
      employee.commissionPct = b.commissionPct;
    }
    if (b.monthlyIncome !== undefined) {
  if (
    typeof b.monthlyIncome !== 'number' ||
    !Number.isFinite(b.monthlyIncome) ||
    b.monthlyIncome < 0
  ) {
    return next(new AppError('Monthly income must be a valid non-negative number', 400));
  }

  employee.monthlyIncome = b.monthlyIncome;
}
    if (typeof b.isActive === 'boolean') employee.isActive = b.isActive;

    if (typeof b.loginId === 'string' && b.loginId.trim()) {
  const lid = b.loginId.trim().toLowerCase();

  if (!LOGIN_ID.test(lid)) {
    throw new AppError('Invalid login ID', 400);
  }

  if (
    lid !== employee.loginId &&
    await Employee.exists({ loginId: lid })
  ) {
    throw new AppError('This login ID is already taken', 409);
  }

  employee.loginId = lid;
}
    if (typeof b.password === 'string' && b.password) {
      if (b.password.length < 8) throw new AppError('Password must be at least 8 characters', 400);
      employee.passwordHash = await bcrypt.hash(b.password, 12);
    }

    await employee.save();
    res.json({ success: true, data: { employee: toDto(employee) } });
  } catch (error) {
    if (isDuplicate(error)) return next(new AppError('This login ID is already taken', 409));
    next(error);
  }
};

export const deleteEmployee = async (
  req: OwnerRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Employee not found', 404);
    }

    const employee = await Employee.findOneAndUpdate(
      {
        _id: id,
        salonId: req.owner!.salonId,
        isActive: true,
      },
      {
        $set: { isActive: false },
      },
      {
        new: true,
      }
    );

    if (!employee) {
      throw new AppError('Employee not found', 404);
    }

    res.json({
      success: true,
      message: 'Employee deleted successfully',
      data: {
        employee: toDto(employee),
      },
    });
  } catch (error) {
    next(error);
  }
};
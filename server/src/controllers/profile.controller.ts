import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { User } from '../models/User.model';
import { Employee } from '../modules/staff/employee.model';
import { Salon } from '../modules/salons/salon.model';
import { AppError } from '../utils/appError';
import type { AuthedRequest } from '../middlewares/session.middleware';

export const getMe = async (req: AuthedRequest, res: Response, next: NextFunction) => {
  try {
    const { userId, salonId, role } = req.auth!;
    if (!mongoose.isValidObjectId(userId)) throw new AppError('Account not found', 404);
    const salon = await Salon.findById(salonId);

    if (role === 'OWNER') {
      const user = await User.findById(userId);
      if (!user || user.isActive === false) throw new AppError('Account not found', 404);
      return res.json({
        success: true,
        data: {
          profile: {
            id: String(user._id),
            role: 'owner',
            name: `${user.firstName} ${user.lastName}`.trim(),
            email: user.email,
            organisation: salon?.name ?? user.organisationName,
          },
        },
      });
    }

    const emp = await Employee.findOne({ _id: userId, salonId });
    if (!emp) throw new AppError('Account not found', 404);
    if (!emp.isActive) throw new AppError('Your account is disabled. Please contact the salon owner.', 403);

    return res.json({
      success: true,
      data: {
        profile: {
          id: String(emp._id),
          role: emp.role === 'RECEPTION' ? 'reception' : 'staff',
          name: emp.name,
          email: emp.email,
          loginId: emp.loginId,
          phone: emp.phone,
          organisation: salon?.name ?? '',
          specialization: emp.specialization ?? '',
          workingShift: emp.workingShift,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
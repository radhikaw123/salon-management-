
import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { User } from '../models/User.model';
import { Salon } from '../modules/salons/salon.model';
import { env } from '../config/env';
import { AppError } from '../utils/appError';
import { Employee } from '../modules/staff/employee.model';

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const session = await mongoose.startSession();

  try {
    const {
      firstName,
      lastName,
      organisationName,
      email,
      password,
      confirmPassword,
    } = req.body;

    // Validate required fields
    if (
      !firstName?.trim() ||
      !lastName?.trim() ||
      !organisationName?.trim() ||
      !email?.trim() ||
      !password ||
      !confirmPassword
    ) {
      throw new AppError('All fields are required', 400);
    }

    if (password.length < 8) {
      throw new AppError(
        'Password must be at least 8 characters',
        400
      );
    }

    if (password !== confirmPassword) {
      throw new AppError('Passwords do not match', 400);
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check existing owner account
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      throw new AppError(
        'An account with this email already exists',
        409
      );
    }

    // Hash owner password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create owner and salon inside one transaction
    const result = await session.withTransaction(async () => {
      const [user] = await User.create(
        [
          {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            organisationName: organisationName.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: 'owner',
          },
        ],
        { session }
      );

      const [salon] = await Salon.create(
        [
          {
            ownerId: user._id,
            name: organisationName.trim(),
            address: '',
          },
        ],
        { session }
      );

      return {
        user,
        salonId: salon._id.toString(),
      };
    });

    if (!result) {
      throw new AppError('Unable to create owner account', 500);
    }

    const registeredUser = result.user;
    const registeredSalonId = result.salonId;

    // Generate access token
    const accessToken = jwt.sign(
      {
        userId: registeredUser._id.toString(),
        salonId: registeredSalonId,
        role: 'OWNER',
      },
      env.JWT_ACCESS_SECRET,
      {
        expiresIn: env.JWT_ACCESS_EXPIRY as jwt.SignOptions['expiresIn'],
      }
    );

    // Generate refresh token
    const refreshToken = jwt.sign(
      {
        userId: registeredUser._id.toString(),
        salonId: registeredSalonId,
        role: 'OWNER',
      },
      env.JWT_REFRESH_SECRET,
      {
        expiresIn: env.JWT_REFRESH_EXPIRY as jwt.SignOptions['expiresIn'],
      }
    );

    return res.status(201).json({
      success: true,
      message: 'Account and salon created successfully',
      data: {
        user: {
          id: registeredUser._id,
          firstName: registeredUser.firstName,
          lastName: registeredUser.lastName,
          organisationName: registeredUser.organisationName,
          email: registeredUser.email,
          role: registeredUser.role,
        },
        salon: {
          id: registeredSalonId,
          name: registeredUser.organisationName,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      'code' in error &&
      error.code === 11000
    ) {
      return next(
        new AppError(
          'An account with this email already exists',
          409
        )
      );
    }

    next(error);
  } finally {
    await session.endSession();
  }
};

const debug = (msg: string) => {
  if (process.env.NODE_ENV !== 'production') console.warn('[auth]', msg);
};

const signTokens = (userId: string, salonId: string, role: string) => {
  const payload = { userId, salonId, role };
  return {
    accessToken: jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRY as jwt.SignOptions['expiresIn'],
    }),
    refreshToken: jwt.sign(payload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRY as jwt.SignOptions['expiresIn'],
    }),
  };
};

// Staff and reception log in with the Login ID the owner created for them
const employeeLogin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { loginId, password, role } = req.body;
    const id = typeof loginId === 'string' ? loginId.trim().toLowerCase() : '';
    if (!id || typeof password !== 'string' || !password) {
      throw new AppError('Login ID and password are required', 400);
    }

    const employee = await Employee.findOne({ loginId: id }).select('+passwordHash');
    const expected = role === 'staff' ? 'STAFF' : 'RECEPTION';
    if (!employee || employee.role !== expected) throw new AppError('Invalid login ID or password', 401);
    if (!employee.isActive) throw new AppError('Your account is disabled. Please contact the salon owner.', 403);

    if (!(await bcrypt.compare(password, employee.passwordHash))) {
      throw new AppError('Invalid login ID or password', 401);
    }

    const salon = await Salon.findById(employee.salonId);
    if (!salon) throw new AppError('Salon not found for this account', 404);

    const userId = String(employee._id);
    const salonId = String(salon._id);
    const tokens = signTokens(userId, salonId, employee.role);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: { id: userId, name: employee.name, loginId: employee.loginId, role: role as string },
        salon: { id: salonId, name: salon.name },
        ...tokens,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  if (req.body?.role === 'staff' || req.body?.role === 'reception') {
    return employeeLogin(req, res, next);
  }

  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user || user.role !== 'owner') throw new AppError('Invalid email or password', 401);
    if (user.isActive === false) throw new AppError('Your account is inactive', 403);
    if (!(await bcrypt.compare(password, user.password))) throw new AppError('Invalid email or password', 401);

    const salon =
      (await Salon.findOne({ ownerId: user._id })) ??
      (await Salon.create({ ownerId: user._id, name: user.organisationName, address: '' }));

    const userId = String(user._id);
    const salonId = String(salon._id);
    const tokens = signTokens(userId, salonId, 'OWNER');

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: userId,
          firstName: user.firstName,
          lastName: user.lastName,
          organisationName: user.organisationName,
          email: user.email,
          role: user.role,
        },
        salon: { id: salonId, name: salon.name },
        ...tokens,
      },
    });
  } catch (error) {
    next(error);
  }
};
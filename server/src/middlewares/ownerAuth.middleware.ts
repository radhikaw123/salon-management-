import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/appError';

export interface OwnerRequest extends Request {
  owner?: { userId: string; salonId: string };
}

export const requireOwner = (req: OwnerRequest, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return next(new AppError('Please log in first', 401));
  try {
    const p = jwt.verify(header.slice(7), env.JWT_ACCESS_SECRET) as { userId: string; salonId: string; role: string };
    if (p.role !== 'OWNER') return next(new AppError('Only the owner can do this', 403));
    req.owner = { userId: p.userId, salonId: p.salonId };
    next();
  } catch {
    next(new AppError('Session expired. Please log in again.', 401));
  }
};
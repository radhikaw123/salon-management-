import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/appError';

export interface AuthedRequest extends Request {
  auth?: { userId: string; salonId: string; role: 'OWNER' | 'STAFF' | 'RECEPTION' };
}

export const requireSession = (req: AuthedRequest, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return next(new AppError('Please log in first', 401));
  try {
    req.auth = jwt.verify(header.slice(7), env.JWT_ACCESS_SECRET) as NonNullable<AuthedRequest['auth']>;
    next();
  } catch {
    next(new AppError('Session expired. Please log in again.', 401));
  }
};
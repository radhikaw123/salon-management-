import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { env } from './config/env';
import { errorHandler } from './middlewares/error.middleware';
import authRoutes from './routes/auth.routes';
import employeeRoutes from './routes/employee.routes';
import serviceRoutes from './routes/service.routes';
import customerRoutes from './routes/customer.routes';
import appointmentRoutes from './routes/appointment.routes';

export const createApp = (): Application => {
  const app = express();

  // Security & utility middlewares
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN }));
  app.use(compression());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  
  // Health check
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
  });

  // Base API v1 endpoint stub
  app.get('/v1', (_req, res) => {
    res.json({ message: 'Salon Management API v1 running' });
  });
  app.use('/v1/auth', authRoutes);
  app.use('/v1/employees', employeeRoutes);
  app.use('/v1/services', serviceRoutes);
  app.use('/v1/customers', customerRoutes);
  app.use('/v1/appointments', appointmentRoutes);
  // Centralized Error Handling Middleware
  app.use(errorHandler);

  return app;
};

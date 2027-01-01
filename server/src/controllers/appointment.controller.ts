
import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

import { Appointment } from '../modules/appointments/appointment.model';
import { Customer } from '../modules/customers/customer.model';
import { Service } from '../modules/services/service.model';
import { Employee } from '../modules/staff/employee.model';
import { AuthedRequest } from '../middlewares/session.middleware';

const sendError = (res: Response, status: number, message: string) =>
  res.status(status).json({ success: false, message });

const validId = (id: unknown): id is string =>
  typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);

const toObjectId = (id: string) => new mongoose.Types.ObjectId(id);

// GET /v1/appointments/catalog
export const getAppointmentCatalog = async (
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const salonId = req.auth?.salonId;

    if (!salonId) {
      return sendError(res, 401, 'Salon session not found');
    }

    const [customers, services, employees] = await Promise.all([
      Customer.find({ salonId, status: { $ne: 'inactive' } })
        .select('name phone email status')
        .sort({ name: 1 })
        .lean(),

      Service.find({ salonId, isActive: true })
        .select('category name durationMins bufferMins price assignedStaffIds')
        .sort({ category: 1, name: 1 })
        .lean(),

      Employee.find({ salonId, isActive: true })
        .select('name role specialization')
        .sort({ name: 1 })
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        customers: customers.map((c) => ({
          id: String(c._id),
          name: c.name,
          phone: c.phone,
          email: c.email,
          status: c.status,
        })),

        services: services.map((s) => ({
          id: String(s._id),
          category: s.category,
          name: s.name,
          durationMins: s.durationMins,
          bufferMins: s.bufferMins,
          price: s.price,
          assignedStaffIds: s.assignedStaffIds.map(String),
        })),

        employees: employees.map((e) => ({
          id: String(e._id),
          name: e.name,
          role: e.role,
          specialization: e.specialization,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /v1/appointments?from=ISO_DATE&to=ISO_DATE
export const listAppointments = async (
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const salonId = req.auth?.salonId;

    if (!salonId) {
      return sendError(res, 401, 'Salon session not found');
    }

    const filter: Record<string, unknown> = { salonId };

    const from = req.query.from
      ? new Date(String(req.query.from))
      : null;

    const to = req.query.to
      ? new Date(String(req.query.to))
      : null;

    if (
      (from && Number.isNaN(from.getTime())) ||
      (to && Number.isNaN(to.getTime()))
    ) {
      return sendError(res, 400, 'Invalid date range');
    }

    if (from || to) {
      const startTime: Record<string, Date> = {};

      if (from) startTime.$gte = from;
      if (to) startTime.$lt = to;

      filter.startTime = startTime;
    }

    const appointments = await Appointment.find(filter)
      .populate('customerId', 'name phone')
      .populate('staffId', 'name role')
      .sort({ startTime: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: { appointments },
    });
  } catch (error) {
    next(error);
  }
};

// POST /v1/appointments
export const createAppointment = async (
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) => {
  let requestIdempotencyKey: string | undefined;

  try {
    const auth = req.auth;

    if (!auth?.salonId || !auth.userId || !auth.role) {
      return sendError(res, 401, 'Invalid session');
    }

    const {
      customerId,
      serviceId,
      staffId,
      startTime,
      source = 'APP',
      notes = '',
      idempotencyKey,
    } = req.body;

    // Always use a unique string instead of null or undefined.
    requestIdempotencyKey =
      typeof idempotencyKey === 'string' && idempotencyKey.trim()
        ? idempotencyKey.trim()
        : randomUUID();

    if (
      !validId(customerId) ||
      !validId(serviceId) ||
      !validId(staffId)
    ) {
      return sendError(
        res,
        400,
        'Select a valid customer, service and staff member'
      );
    }

    const start = new Date(startTime);

    if (!startTime || Number.isNaN(start.getTime())) {
      return sendError(
        res,
        400,
        'A valid appointment date and time are required'
      );
    }

    if (!['APP', 'PHONE', 'WALK_IN'].includes(source)) {
      return sendError(res, 400, 'Invalid appointment source');
    }

    // Check whether this request has already created an appointment.
    const existing = await Appointment.findOne({
      salonId: auth.salonId,
      idempotencyKey: requestIdempotencyKey,
    });

    if (existing) {
      return res.status(200).json({
        success: true,
        data: { appointment: existing },
      });
    }

    // Validate customer, service and employee.
    const [customer, service, employee] = await Promise.all([
      Customer.findOne({
        _id: customerId,
        salonId: auth.salonId,
      }),

      Service.findOne({
        _id: serviceId,
        salonId: auth.salonId,
        isActive: true,
      }),

      Employee.findOne({
        _id: staffId,
        salonId: auth.salonId,
        isActive: true,
      }),
    ]);

    if (!customer) {
      return sendError(res, 404, 'Customer not found');
    }

    if (!service) {
      return sendError(res, 404, 'Active service not found');
    }

    if (!employee) {
      return sendError(res, 404, 'Active staff member not found');
    }

    // Check whether employee is assigned to this service.
    if (
      service.assignedStaffIds.length > 0 &&
      !service.assignedStaffIds.some(
        (id) => id.toString() === staffId
      )
    ) {
      return sendError(
        res,
        400,
        'This staff member is not assigned to the selected service'
      );
    }

    // Calculate appointment end time including service buffer.
    const end = new Date(
      start.getTime() +
        (service.durationMins + service.bufferMins) * 60_000
    );

    // Check staff availability.
    const overlap = await Appointment.findOne({
      salonId: auth.salonId,
      staffId: toObjectId(staffId),
      status: { $nin: ['CANCELLED', 'NO_SHOW'] },
      startTime: { $lt: end },
      endTime: { $gt: start },
    }).lean();

    if (overlap) {
      return sendError(
        res,
        409,
        'This staff member already has an appointment during that time'
      );
    }

    // Create appointment.
    const appointment = await Appointment.create({
      salonId: toObjectId(auth.salonId),
      customerId: toObjectId(customerId),
      staffId: toObjectId(staffId),

      servicesSnapshot: [
        {
          serviceId: service._id,
          name: service.name,
          durationMins: service.durationMins,
          price: service.price,
        },
      ],

      startTime: start,
      endTime: end,

      status: 'BOOKED',
      source,

      createdBy: toObjectId(auth.userId),
      createdByRole: auth.role,

      idempotencyKey: requestIdempotencyKey,

      notes: String(notes).trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Appointment created successfully',
      data: { appointment },
    });
  } catch (error) {
    // Handle simultaneous duplicate requests safely.
    if (
      (error as { code?: number })?.code === 11000 &&
      requestIdempotencyKey &&
      req.auth?.salonId
    ) {
      try {
        const existing = await Appointment.findOne({
          salonId: req.auth.salonId,
          idempotencyKey: requestIdempotencyKey,
        });

        if (existing) {
          return res.status(200).json({
            success: true,
            data: { appointment: existing },
          });
        }
      } catch (lookupError) {
        return next(lookupError);
      }
    }

    return next(error);
  }
};

// PATCH /v1/appointments/:id/status
export const updateAppointmentStatus = async (
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const salonId = req.auth?.salonId;
    const { id } = req.params;
    const { status } = req.body;

    if (!salonId) {
      return sendError(res, 401, 'Salon session not found');
    }

    if (!validId(id)) {
      return sendError(res, 400, 'Invalid appointment ID');
    }

    const statusMap: Record<string, string> = {
      pending: 'BOOKED',
      confirmed: 'BOOKED',
      checked_in: 'CHECKED_IN',
      in_progress: 'IN_PROGRESS',
      completed: 'COMPLETED',
      no_show: 'NO_SHOW',
      cancelled: 'CANCELLED',
    };

    const nextStatus =
      statusMap[String(status).toLowerCase()] ??
      String(status).toUpperCase();

    const allowed = [
      'BOOKED',
      'CHECKED_IN',
      'IN_PROGRESS',
      'COMPLETED',
      'NO_SHOW',
      'CANCELLED',
    ];

    if (!allowed.includes(nextStatus)) {
      return sendError(res, 400, 'Invalid appointment status');
    }

    const appointment = await Appointment.findOneAndUpdate(
      { _id: id, salonId },
      { $set: { status: nextStatus } },
      { new: true, runValidators: true }
    );

    if (!appointment) {
      return sendError(res, 404, 'Appointment not found');
    }

    return res.status(200).json({
      success: true,
      message: 'Appointment status updated',
      data: { appointment },
    });
  } catch (error) {
    next(error);
  }
};

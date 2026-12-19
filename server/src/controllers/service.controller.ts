import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';

import { Service, type IService } from '../modules/services/service.model';
import { ServiceCategory } from '../modules/services/serviceCategory.model';
import { Employee } from '../modules/staff/employee.model';
import { AppError } from '../utils/appError';
import type { OwnerRequest } from '../middlewares/ownerAuth.middleware';

const toDto = (service: IService) => ({
  id: String(service._id),
  category: service.category,
  name: service.name,
  description: service.description ?? '',
  durationMins: service.durationMins,
  bufferMins: service.bufferMins,
  price: service.price,
  assignedStaffIds: service.assignedStaffIds.map((id) => String(id)),
  isPopular: service.isPopular,
  isActive: service.isActive,
  createdAt: service.createdAt,
  updatedAt: service.updatedAt,
});

const getSalonId = (req: OwnerRequest) => req.owner!.salonId;

const validateServiceId = (id: string) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Service not found', 404);
  }
};

const resolveCategory = async (salonId: string, categoryName: unknown) => {
  if (typeof categoryName !== 'string' || !categoryName.trim()) {
    throw new AppError('Please select a valid service category', 400);
  }

  const category = await ServiceCategory.findOne({
    salonId,
    normalizedName: categoryName.trim().toLowerCase(),
    isActive: true,
  });

  if (!category) {
    throw new AppError('Selected category was not found or is inactive', 400);
  }

  return category.name;
};

const validateStaffIds = async (
  salonId: string,
  staffIds: unknown
): Promise<mongoose.Types.ObjectId[]> => {
  if (!Array.isArray(staffIds)) {
    throw new AppError('Assigned staff must be an array', 400);
  }

  const uniqueIds = [...new Set(staffIds)];

  for (const id of uniqueIds) {
    if (typeof id !== 'string' || !mongoose.isValidObjectId(id)) {
      throw new AppError('One or more selected employees are invalid', 400);
    }
  }

  if (uniqueIds.length === 0) return [];

  const employees = await Employee.find({
    _id: { $in: uniqueIds },
    salonId,
    role: 'STAFF',
    isActive: true,
  }).select('_id');

  if (employees.length !== uniqueIds.length) {
    throw new AppError(
      'One or more selected employees are inactive or do not belong to this salon',
      400
    );
  }

  return uniqueIds.map((id) => new mongoose.Types.ObjectId(id));
};

const validateNumber = (
  value: unknown,
  field: string,
  minimum: number
): number => {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < minimum
  ) {
    throw new AppError(
      `${field} must be a valid number greater than or equal to ${minimum}`,
      400
    );
  }

  return value;
};

const serviceNameExists = async (
  salonId: string,
  category: string,
  name: string,
  excludeId?: string
) => {
  const filter: Record<string, unknown> = {
    salonId,
    category,
    name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
  };

  if (excludeId) filter._id = { $ne: excludeId };

  return Boolean(await Service.exists(filter));
};

// CREATE SERVICE
export const createService = async (
  req: OwnerRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const salonId = getSalonId(req);
    const body = req.body;

    if (typeof body.name !== 'string' || !body.name.trim()) {
      throw new AppError('Service name is required', 400);
    }

    const category = await resolveCategory(salonId, body.category);
    const name = body.name.trim();

    if (await serviceNameExists(salonId, category, name)) {
      throw new AppError(
        'A service with this name already exists in this category',
        409
      );
    }

    const durationMins = validateNumber(
      body.durationMins,
      'Duration',
      1
    );

    const bufferMins =
      body.bufferMins === undefined
        ? 5
        : validateNumber(body.bufferMins, 'Buffer time', 0);

    const price = validateNumber(body.price, 'Price', 0);

    const assignedStaffIds =
      body.assignedStaffIds === undefined
        ? []
        : await validateStaffIds(salonId, body.assignedStaffIds);

    if (
      body.isPopular !== undefined &&
      typeof body.isPopular !== 'boolean'
    ) {
      throw new AppError('Popular status must be true or false', 400);
    }

    if (
      body.isActive !== undefined &&
      typeof body.isActive !== 'boolean'
    ) {
      throw new AppError('Active status must be true or false', 400);
    }

    const service = await Service.create({
      salonId,
      category,
      name,
      description:
        typeof body.description === 'string'
          ? body.description.trim()
          : '',
      durationMins,
      bufferMins,
      price,
      assignedStaffIds,
      isPopular: body.isPopular ?? false,
      isActive: body.isActive ?? true,
    });

    res.status(201).json({
      success: true,
      data: { service: toDto(service) },
    });
  } catch (error) {
    next(error);
  }
};

// LIST SERVICES
export const listServices = async (
  req: OwnerRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const services = await Service.find({
      salonId: getSalonId(req),
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { services: services.map(toDto) },
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE SERVICE
export const updateService = async (
  req: OwnerRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const salonId = getSalonId(req);
    const id = String(req.params.id);

    validateServiceId(id);

    const service = await Service.findOne({
      _id: id,
      salonId,
    });

    if (!service) {
      throw new AppError('Service not found', 404);
    }

    const body = req.body;

    if (body.category !== undefined) {
      service.category = await resolveCategory(salonId, body.category);
    }

    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || !body.name.trim()) {
        throw new AppError('Service name cannot be empty', 400);
      }

      service.name = body.name.trim();
    }

    if (
      body.category !== undefined ||
      body.name !== undefined
    ) {
      if (
        await serviceNameExists(
          salonId,
          service.category,
          service.name,
          id
        )
      ) {
        throw new AppError(
          'A service with this name already exists in this category',
          409
        );
      }
    }

    if (body.description !== undefined) {
      if (typeof body.description !== 'string') {
        throw new AppError('Description must be text', 400);
      }
      service.description = body.description.trim();
    }

    if (body.durationMins !== undefined) {
      service.durationMins = validateNumber(
        body.durationMins,
        'Duration',
        1
      );
    }

    if (body.bufferMins !== undefined) {
      service.bufferMins = validateNumber(
        body.bufferMins,
        'Buffer time',
        0
      );
    }

    if (body.price !== undefined) {
      service.price = validateNumber(body.price, 'Price', 0);
    }

    if (body.assignedStaffIds !== undefined) {
      service.assignedStaffIds = await validateStaffIds(
        salonId,
        body.assignedStaffIds
      );
    }

    if (body.isPopular !== undefined) {
      if (typeof body.isPopular !== 'boolean') {
        throw new AppError('Popular status must be true or false', 400);
      }
      service.isPopular = body.isPopular;
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== 'boolean') {
        throw new AppError('Active status must be true or false', 400);
      }
      service.isActive = body.isActive;
    }

    await service.save();

    res.json({
      success: true,
      data: { service: toDto(service) },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE SERVICE
export const deleteService = async (
  req: OwnerRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const salonId = getSalonId(req);
    const id = String(req.params.id);

    validateServiceId(id);

    const service = await Service.findOneAndDelete({
      _id: id,
      salonId,
    });

    if (!service) {
      throw new AppError('Service not found', 404);
    }

    res.json({
      success: true,
      message: 'Service deleted successfully',
      data: { service: toDto(service) },
    });
  } catch (error) {
    next(error);
  }
};
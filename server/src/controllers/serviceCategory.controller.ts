import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { ServiceCategory } from '../modules/services/serviceCategory.model';
import { Service } from '../modules/services/service.model';
import {
  uploadServiceImage,
  deleteServiceImage,
} from '../modules/services/serviceImage.service';
import { AppError } from '../utils/appError';
import type { OwnerRequest } from '../middlewares/ownerAuth.middleware';

const toDto = (category: InstanceType<typeof ServiceCategory>) => ({
  id: String(category._id),
  name: category.name,
  description: category.description ?? '',
  imageUrl: category.imageUrl ?? '',
  isActive: category.isActive,
  createdAt: category.createdAt,
  updatedAt: category.updatedAt,
});

const isDuplicate = (err: unknown) =>
  typeof err === 'object' &&
  err !== null &&
  (err as { code?: number }).code === 11000;

const cleanupImage = async (publicId?: string) => {
  if (!publicId) return;

  try {
    await deleteServiceImage(publicId);
  } catch {
    // Database operations should not fail because image cleanup failed.
  }
};

export const createCategory = async (
  req: OwnerRequest,
  res: Response,
  next: NextFunction
) => {
  let uploadedPublicId: string | undefined;

  try {
    const { name, description } = req.body;

    if (typeof name !== 'string' || !name.trim()) {
      throw new AppError('Category name is required', 400);
    }

    const trimmedName = name.trim();
    const normalizedName = trimmedName.toLowerCase();

    if (
      await ServiceCategory.exists({
        salonId: req.owner!.salonId,
        normalizedName,
      })
    ) {
      throw new AppError('This category already exists', 409);
    }

    let imageData = {};

    if (req.file) {
      const uploaded = await uploadServiceImage(
        req.file.buffer,
        req.file.mimetype
      );

      uploadedPublicId = uploaded.imagePublicId;

      imageData = {
        imageUrl: uploaded.imageUrl,
        imagePublicId: uploaded.imagePublicId,
      };
    }

    const category = await ServiceCategory.create({
      salonId: req.owner!.salonId,
      name: trimmedName,
      normalizedName,
      description:
        typeof description === 'string' ? description.trim() : '',
      ...imageData,
    });

    res.status(201).json({
      success: true,
      data: { category: toDto(category) },
    });
  } catch (error) {
    await cleanupImage(uploadedPublicId);

    if (isDuplicate(error)) {
      return next(new AppError('This category already exists', 409));
    }

    next(error);
  }
};

export const listCategories = async (
  req: OwnerRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const categories = await ServiceCategory.find({
      salonId: req.owner!.salonId,
    }).sort({ name: 1 });

    res.json({
      success: true,
      data: {
        categories: categories.map(toDto),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (
  req: OwnerRequest,
  res: Response,
  next: NextFunction
) => {
  let uploadedPublicId: string | undefined;

  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Category not found', 404);
    }

    const category = await ServiceCategory.findOne({
      _id: id,
      salonId: req.owner!.salonId,
    });

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    const oldName = category.name;
    const oldImagePublicId = category.imagePublicId;

    const body = req.body;
    let renamed = false;

    if (typeof body.name === 'string') {
      const newName = body.name.trim();

      if (!newName) {
        throw new AppError('Category name cannot be empty', 400);
      }

      const normalizedName = newName.toLowerCase();

      if (normalizedName !== category.normalizedName) {
        const duplicate = await ServiceCategory.exists({
          salonId: req.owner!.salonId,
          normalizedName,
          _id: { $ne: category._id },
        });

        if (duplicate) {
          throw new AppError('This category already exists', 409);
        }

        category.name = newName;
        category.normalizedName = normalizedName;
        renamed = true;
      }
    }

    if (typeof body.description === 'string') {
      category.description = body.description.trim();
    }

    if (typeof body.isActive === 'boolean') {
      category.isActive = body.isActive;
    }

    let newImageUploaded = false;

    if (req.file) {
      const uploaded = await uploadServiceImage(
        req.file.buffer,
        req.file.mimetype
      );

      uploadedPublicId = uploaded.imagePublicId;
      newImageUploaded = true;

      category.imageUrl = uploaded.imageUrl;
      category.imagePublicId = uploaded.imagePublicId;
    }

    // Keep existing services connected when a category is renamed.
    if (renamed) {
      await Service.updateMany(
        {
          salonId: req.owner!.salonId,
          category: oldName,
        },
        {
          $set: { category: category.name },
        }
      );
    }

    try {
      await category.save();
    } catch (saveError) {
      // Restore service category names if saving the category fails.
      if (renamed) {
        await Service.updateMany(
          {
            salonId: req.owner!.salonId,
            category: category.name,
          },
          {
            $set: { category: oldName },
          }
        );
      }

      throw saveError;
    }

    // Remove the previous image only after the new image is saved.
    if (newImageUploaded && oldImagePublicId) {
      await cleanupImage(oldImagePublicId);
    }

    res.json({
      success: true,
      data: { category: toDto(category) },
    });
  } catch (error) {
    await cleanupImage(uploadedPublicId);

    if (isDuplicate(error)) {
      return next(new AppError('This category already exists', 409));
    }

    next(error);
  }
};

export const deleteCategory = async (
  req: OwnerRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Category not found', 404);
    }

    const category = await ServiceCategory.findOne({
      _id: id,
      salonId: req.owner!.salonId,
    });

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    const linkedServices = await Service.countDocuments({
      salonId: req.owner!.salonId,
      category: category.name,
    });

    if (linkedServices > 0) {
      throw new AppError(
        'This category has services assigned to it. Reassign or remove those services first.',
        409
      );
    }

    const imagePublicId = category.imagePublicId;

    await category.deleteOne();

    await cleanupImage(imagePublicId);

    res.json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
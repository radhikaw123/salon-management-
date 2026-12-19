
import mongoose, { Document, Schema } from 'mongoose';

export interface IServiceCategory extends Document {
  salonId: mongoose.Types.ObjectId;
  name: string;
  normalizedName: string;
  description?: string;
  imageUrl?: string;
  imagePublicId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceCategorySchema = new Schema<IServiceCategory>(
  {
    salonId: {
      type: Schema.Types.ObjectId,
      ref: 'Salon',
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    normalizedName: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    imageUrl: {
      type: String,
      default: '',
    },

    imagePublicId: {
      type: String,
      default: '',
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Category names must be unique within each salon.
ServiceCategorySchema.index(
  { salonId: 1, normalizedName: 1 },
  { unique: true }
);

export const ServiceCategory = mongoose.model<IServiceCategory>(
  'ServiceCategory',
  ServiceCategorySchema
);


import mongoose, { Schema, Document } from 'mongoose';

export interface IService extends Document {
  salonId: mongoose.Types.ObjectId;
  category: string;
  name: string;
  description?: string;
  durationMins: number;
  bufferMins: number;
  price: number;
  assignedStaffIds: mongoose.Types.ObjectId[];
  isPopular: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    salonId: {
      type: Schema.Types.ObjectId,
      ref: 'Salon',
      required: true,
      index: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    durationMins: {
      type: Number,
      required: true,
      min: 1,
    },

    bufferMins: {
      type: Number,
      default: 5,
      min: 0,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    assignedStaffIds: [
  {
    type: Schema.Types.ObjectId,
    ref: 'Employee',
  },
],

    isPopular: {
      type: Boolean,
      default: false,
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

export const Service = mongoose.model<IService>('Service', ServiceSchema);

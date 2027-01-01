import mongoose, { Schema, Types } from 'mongoose';

export type CustomerStatus = 'new' | 'active' | 'vip' | 'inactive';

export interface ICustomer {
  salonId: Types.ObjectId;
  name: string;
  phone: string;
  phoneDigits: string;
  email: string;
  assignedEmployee: Types.ObjectId | null;
  status: CustomerStatus;
  preferences: string;
  instructions: string;
  remarks: string;
  lastVisit: Date | null;
  visits: number;
  createdAt: Date;
  updatedAt: Date;
}

const customerSchema = new Schema<ICustomer>(
  {
    salonId: { type: Schema.Types.ObjectId, ref: 'Salon', required: true, index: true },

    // 1. Personal Information
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    phoneDigits: { type: String, required: true, index: true },
    email: { type: String, default: '', trim: true, lowercase: true },

    // 2. Allocation & Status
    assignedEmployee: { type: Schema.Types.ObjectId, ref: 'Employee', default: null, index: true },
    status: {
      type: String,
      enum: ['new', 'active', 'vip', 'inactive'],
      default: 'new',
    },

    // 3. Notes
    preferences: { type: String, default: '', trim: true },
    instructions: { type: String, default: '', trim: true },
    remarks: { type: String, default: '', trim: true },

    // History tracking
    lastVisit: { type: Date, default: null },
    visits: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

customerSchema.index({ salonId: 1, phoneDigits: 1 }, { unique: true });

export const Customer =
  mongoose.models.Customer || mongoose.model<ICustomer>('Customer', customerSchema);
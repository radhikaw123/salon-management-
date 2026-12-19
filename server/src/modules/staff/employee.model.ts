
import mongoose, { Schema, Document } from 'mongoose';

export type EmployeeRole = 'RECEPTION' | 'STAFF';

export interface IEmployee extends Document {
  salonId: mongoose.Types.ObjectId;
  name: string;
  role: EmployeeRole;
  specialization?: string;
  phone: string;
  email: string;
  loginId: string;
  passwordHash: string;
  workingShift: string;
  commissionPct: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  monthlyIncome: number;
}

const EmployeeSchema = new Schema<IEmployee>(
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

    role: {
      type: String,
      enum: ['RECEPTION', 'STAFF'],
      required: true,
    },

    specialization: {
      type: String,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

   loginId: {
  type: String,
  required: true,
  lowercase: true,
  trim: true,
  unique: true,
},

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    workingShift: {
      type: String,
      required: true,
      default: '9:00 AM - 5:00 PM',
    },

    commissionPct: {
      type: Number,
      default: 20,
      min: 0,
      max: 100,
    },
    monthlyIncome: {
  type: Number,
  required: true,
  default: 0,
  min: 0,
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

// Login ID must be unique within each salon.
EmployeeSchema.index(
  { loginId: 1 },
  { unique: true, name: 'loginId_1' }
);
export const Employee = mongoose.model<IEmployee>(
  'Employee',
  EmployeeSchema
);

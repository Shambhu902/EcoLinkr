import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcrypt';

export type UserRole = 'COLLECTOR' | 'RECYCLER' | 'ADMIN';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION' | 'DEACTIVATED';

export interface IUserDocument extends Document {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  phone?: string;
  profilePicture?: string;
  preferredLanguage?: string;
  accountStatus: AccountStatus;
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
  emailOtpAttempts?: number;
  unverifiedExpiresAt?: Date;
  emailOtpLastSentAt?: Date;

  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };

  // Collector specific
  totalEarnings?: number;
  preferredPaymentMethod?: 'UPI' | 'BANK_TRANSFER' | 'CASH';
  paymentDetails?: {
    upiId?: string;
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
  };

  // Recycler specific
  companyName?: string;
  contactPerson?: string;
  registrationNumber?: string; // GSTIN or CIN or Government ID
  registeredBusinessAddress?: string;
  licenseNumber?: string;
  facilityAddress?: string;
  acceptedMaterials?: string[];
  acceptedCategories?: string[];
  operatingLocations?: string[];
  serviceRadiusKm?: number;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  verifiedAt?: Date;
  verifiedBy?: string;
  documents?: Array<{
    name: string;
    url: string;
    documentType?: string;
    uploadedAt: Date;
  }>;

  // Security & recovery
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  resetOtpAttempts?: number;
  resetOtpLastSentAt?: Date;
  lastLoginAt?: Date;
  tokenVersion: number;

  comparePassword(candidatePassword: string): Promise<boolean>;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['COLLECTOR', 'RECYCLER', 'ADMIN'],
      required: true,
      default: 'COLLECTOR',
    },
    phone: { type: String, trim: true },
    profilePicture: {
      type: String,
      default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    },
    preferredLanguage: { type: String, default: 'en' },
    accountStatus: {
      type: String,
      enum: ['ACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION', 'DEACTIVATED'],
      default: 'ACTIVE',
    },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String },
    emailVerificationExpires: { type: Date },
    emailOtpAttempts: { type: Number, default: 0 },
    // Unverified signups are auto-deleted by MongoDB (TTL) once this passes; cleared on verification
    unverifiedExpiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
    emailOtpLastSentAt: { type: Date },

    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      pincode: { type: String, default: '' },
      coordinates: {
        lat: { type: Number, default: 28.6139 },
        lng: { type: Number, default: 77.2090 },
      },
    },

    totalEarnings: { type: Number, default: 0 },
    preferredPaymentMethod: {
      type: String,
      enum: ['UPI', 'BANK_TRANSFER', 'CASH'],
      default: 'UPI',
    },
    paymentDetails: {
      upiId: { type: String, default: '' },
      accountNumber: { type: String, default: '' },
      ifscCode: { type: String, default: '' },
      bankName: { type: String, default: '' },
    },

    // Recycler attributes
    companyName: { type: String, trim: true },
    contactPerson: { type: String, trim: true },
    registrationNumber: { type: String, trim: true },
    registeredBusinessAddress: { type: String, trim: true },
    licenseNumber: { type: String, trim: true },
    facilityAddress: { type: String, trim: true },
    acceptedMaterials: [{ type: String }],
    acceptedCategories: [{ type: String }],
    operatingLocations: [{ type: String }],
    serviceRadiusKm: { type: Number, default: 30 },
    verificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED'],
      default: function (this: IUserDocument) {
        return this.role === 'RECYCLER' ? 'PENDING' : 'VERIFIED';
      },
    },
    verificationNotes: { type: String, default: '' },
    verifiedAt: { type: Date },
    verifiedBy: { type: String },
    documents: [
      {
        name: { type: String },
        url: { type: String },
        documentType: { type: String, default: 'BUSINESS_LICENSE' },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],

    // Security & recovery
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    resetOtpAttempts: { type: Number, default: 0 },
    resetOtpLastSentAt: { type: Date },
    lastLoginAt: { type: Date },
    tokenVersion: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

// Indexes
UserSchema.index({ role: 1, verificationStatus: 1 });
UserSchema.index({ 'address.city': 1, 'address.state': 1 });
UserSchema.index({ registrationNumber: 1 }, { sparse: true });

// Hash password before saving
UserSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model<IUserDocument>('User', UserSchema);

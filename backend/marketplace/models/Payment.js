const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema(
  {
    paymentReference: {
      type: String,
      required: true,
      unique: true,
    },
    transactionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Transaction',
      required: true,
    },
    listingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
    },
    collectorId: { type: String, required: true },
    collectorName: { type: String, required: true },
    recyclerId: { type: String, required: true },
    recyclerName: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'BANK_TRANSFER', 'ESCROW', 'CASH_ON_HANDOVER'],
      default: 'UPI',
    },
    paymentGatewayProvider: {
      type: String,
      enum: ['INTERNAL_ESCROW', 'RAZORPAY', 'STRIPE', 'MANUAL_SETTLEMENT'],
      default: 'INTERNAL_ESCROW',
    },
    gatewayOrderId: { type: String },
    gatewayPaymentId: { type: String },
    gatewaySignature: { type: String },
    status: {
      type: String,
      enum: ['PENDING', 'INITIATED', 'PROCESSING', 'SUCCESS', 'FAILED', 'REFUNDED'],
      default: 'PENDING',
    },
    failureReason: { type: String },
    paidAt: { type: Date },
    auditHistory: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        actor: { type: String, required: true },
        notes: { type: String },
      },
    ],
  },
  {
    timestamps: true,
  }
);

PaymentSchema.index({ transactionId: 1 });
PaymentSchema.index({ collectorId: 1, createdAt: -1 });
PaymentSchema.index({ recyclerId: 1, createdAt: -1 });
PaymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', PaymentSchema);

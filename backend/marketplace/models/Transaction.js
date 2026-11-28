const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema(
  {
    transactionNumber: {
      type: String,
      required: true,
      unique: true,
    },
    transactionId: {
      type: String,
    },
    listingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
    },
    offerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Offer',
      required: true,
      unique: true, // Prevents duplicate transactions for same offer
    },
    collectorId: { type: String, required: true },
    collectorName: { type: String, required: true },
    collectorPhone: { type: String },
    recyclerId: { type: String, required: true },
    recyclerName: { type: String, required: true },
    recyclerCompany: { type: String },
    materialName: { type: String, required: true },
    agreedAmount: { type: Number, required: true, min: 0 },
    agreedWeightOrUnits: { type: Number, default: 1 },
    unit: { type: String, default: 'KG' },
    status: {
      type: String,
      enum: [
        'HANDOVER_PENDING',
        'HANDOVER_VERIFIED',
        'RECYCLER_CONFIRMED',
        'PAYMENT_PENDING',
        'COMPLETED',
        'CANCELLED',
        'DISPUTED',
      ],
      default: 'HANDOVER_PENDING',
    },
    paymentStatus: {
      type: String,
      enum: ['UNPAID', 'INITIATED', 'PROCESSING', 'PAID', 'REFUNDED', 'FAILED'],
      default: 'UNPAID',
    },
    handoverStatus: {
      type: String,
      enum: ['PENDING', 'COLLECTOR_PRESENT', 'RECYCLER_SCANNED', 'VERIFIED'],
      default: 'PENDING',
    },
    verification: {
      qrCodeToken: { type: String, required: true },
      qrGeneratedAt: { type: Date, default: Date.now },
      qrVerifiedAt: { type: Date },
      collectorConfirmed: { type: Boolean, default: false },
      collectorConfirmedAt: { type: Date },
      collectorGps: {
        lat: { type: Number },
        lng: { type: Number },
        accuracyMeters: { type: Number },
        timestamp: { type: Date },
      },
      recyclerConfirmed: { type: Boolean, default: false },
      recyclerConfirmedAt: { type: Date },
      recyclerGps: {
        lat: { type: Number },
        lng: { type: Number },
        accuracyMeters: { type: Number },
        timestamp: { type: Date },
      },
      gpsDistanceMeters: { type: Number },
      photoEvidenceUrl: { type: String },
      actualWeightMeasuredKg: { type: Number },
      actualAmountPaid: { type: Number },
      paymentMethod: { type: String, default: 'UPI' },
      paymentNotes: { type: String },
      paymentReferenceId: { type: String },
      completionNotes: { type: String },
    },
    timeline: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        actor: { type: String, required: true },
        notes: { type: String },
      },
    ],
    cancellationReason: { type: String },
    disputeDetails: {
      raisedBy: { type: String },
      reason: { type: String },
      status: { type: String, enum: ['OPEN', 'RESOLVED', 'DISMISSED'] },
      resolutionNotes: { type: String },
    },
  },
  {
    timestamps: true,
  }
);

TransactionSchema.index({ collectorId: 1, createdAt: -1 });
TransactionSchema.index({ recyclerId: 1, createdAt: -1 });
TransactionSchema.index({ status: 1 });
TransactionSchema.index({ paymentStatus: 1 });

module.exports = mongoose.model('Transaction', TransactionSchema);

const mongoose = require('mongoose');

const OfferSchema = new mongoose.Schema(
  {
    listingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
    },
    recyclerId: { type: String, required: true },
    recyclerName: { type: String, required: true },
    recyclerCompany: { type: String, default: 'Certified Recycler' },
    recyclerLicense: { type: String, default: 'CPCB-VERIFIED' },
    recyclerVerificationStatus: { type: String, default: 'VERIFIED' },
    offeredPricePerUnit: { type: Number, required: true, min: 0 },
    totalOfferedAmount: { type: Number, required: true, min: 0 },
    message: { type: String, default: '' },
    validityDays: { type: Number, default: 7 },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    proposedPickupDate: { type: Date },
    status: {
      type: String,
      enum: ['ACTIVE', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'EXPIRED'],
      default: 'ACTIVE',
    },
  },
  {
    timestamps: true,
  }
);

OfferSchema.index({ listingId: 1, recyclerId: 1 });
OfferSchema.index({ recyclerId: 1, createdAt: -1 });
OfferSchema.index({ status: 1 });

module.exports = mongoose.model('Offer', OfferSchema);

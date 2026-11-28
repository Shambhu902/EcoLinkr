const mongoose = require('mongoose');

const ListingSchema = new mongoose.Schema(
  {
    collectorId: { type: String, required: true },
    collectorName: { type: String, required: true },
    collectorEmail: { type: String },
    collectorPhone: { type: String },
    title: { type: String, required: true, trim: true },
    categoryId: { type: String, required: true },
    categoryName: { type: String, required: true },
    materialId: { type: String },
    materialCode: { type: String },
    materialName: { type: String },
    description: { type: String, default: '' },
    weight: { type: Number, default: 1 },
    quantity: { type: Number, default: 1 },
    unit: { type: String, enum: ['KG', 'UNIT'], default: 'KG' },
    condition: {
      type: String,
      enum: ['brandNew', 'working', 'minorFlaws', 'broken', 'scrapOnly'],
      default: 'working',
    },
    estimatedValue: { type: Number, default: 0 },
    photos: [{ type: String }],
    location: {
      address: { type: String, default: 'Connaught Place, New Delhi' },
      city: { type: String, default: 'New Delhi' },
      state: { type: String, default: 'Delhi' },
      pincode: { type: String, default: '110001' },
      coordinates: {
        lat: { type: Number, default: 28.6139 },
        lng: { type: Number, default: 77.2090 },
      },
    },
    status: {
      type: String,
      enum: ['DRAFT', 'AVAILABLE', 'UNDER_OFFER', 'TRANSACTION_PENDING', 'COMPLETED', 'CANCELLED'],
      default: 'AVAILABLE',
    },
    isDraft: { type: Boolean, default: false },
    publishedAt: { type: Date, default: Date.now },
    offersCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

ListingSchema.index({ collectorId: 1, createdAt: -1 });
ListingSchema.index({ status: 1, categoryId: 1 });
ListingSchema.index({ 'location.city': 1, 'location.state': 1 });
ListingSchema.index({ title: 'text', description: 'text', categoryName: 'text' });

module.exports = mongoose.model('Listing', ListingSchema);

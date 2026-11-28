const mongoose = require('mongoose');

const SubcategorySchema = new mongoose.Schema({
  id: { type: String, required: true, trim: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  defaultHazardClassification: {
    type: String,
    enum: ['NONE', 'LOW', 'MODERATE', 'HIGH', 'CRITICAL'],
    default: 'LOW',
  },
  defaultRecyclingMethod: { type: String, default: 'Mechanical Separation & Shredding' },
  isActive: { type: Boolean, default: true },
});

const CategorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    icon: { type: String, default: 'Box' },
    subcategories: [SubcategorySchema],
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

CategorySchema.index({ isActive: 1, displayOrder: 1 });

module.exports = mongoose.model('Category', CategorySchema);

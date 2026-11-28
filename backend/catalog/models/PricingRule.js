const mongoose = require('mongoose');

const PricingRuleSchema = new mongoose.Schema(
  {
    materialId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Material',
      required: true,
    },
    // Location-based pricing
    state: { type: String, trim: true },
    city: { type: String, trim: true },
    locationMultiplier: { type: Number, default: 1.0 },

    // Recycler-specific pricing override
    recyclerId: { type: String, trim: true },
    recyclerName: { type: String, trim: true },
    customPricePerUnit: { type: Number },

    effectiveFrom: { type: Date, default: Date.now },
    effectiveTo: { type: Date },
    isActive: { type: Boolean, default: true },
    updatedBy: { type: String, default: 'Admin' },
    notes: { type: String, default: '' },
  },
  {
    timestamps: true,
  }
);

PricingRuleSchema.index({ materialId: 1, recyclerId: 1 });
PricingRuleSchema.index({ state: 1, city: 1 });
PricingRuleSchema.index({ isActive: 1, effectiveFrom: 1, effectiveTo: 1 });

module.exports = mongoose.model('PricingRule', PricingRuleSchema);

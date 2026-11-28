const mongoose = require('mongoose');

const PriceHistorySchema = new mongoose.Schema(
  {
    materialId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Material',
      required: true,
    },
    materialName: { type: String, required: true },
    materialCode: { type: String },
    previousPrice: { type: Number, required: true },
    newPrice: { type: Number, required: true },
    percentageChange: { type: Number },
    changedBy: { type: String, default: 'Admin' },
    reason: { type: String, default: 'Market rate adjustment' },
    effectiveDate: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

PriceHistorySchema.pre('save', function () {
  if (this.previousPrice && this.newPrice) {
    this.percentageChange =
      Math.round(((this.newPrice - this.previousPrice) / this.previousPrice) * 10000) / 100;
  }
});

PriceHistorySchema.index({ materialId: 1, createdAt: -1 });

module.exports = mongoose.model('PriceHistory', PriceHistorySchema);

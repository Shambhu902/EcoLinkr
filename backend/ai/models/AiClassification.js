const mongoose = require('mongoose');

const AiClassificationSchema = new mongoose.Schema(
  {
    userId: { type: String },
    imageUrl: { type: String },
    fileName: { type: String },
    detectedCategory: { type: String, required: true },
    categoryName: { type: String, required: true },
    detectedSubcategory: { type: String },
    confidence: { type: Number, required: true },
    suggestedCondition: { type: String, default: 'working' },
    hazardousMaterials: [{ type: String }],
    recoverableMetals: [{ type: String }],
    safetyAdvisory: { type: String },
    userConfirmed: { type: Boolean, default: false },
    userCorrectedCategory: { type: String },
    modelEngine: { type: String, default: 'HYBRID_VISION_RULESET' },
  },
  {
    timestamps: true,
  }
);

AiClassificationSchema.index({ userId: 1, createdAt: -1 });
AiClassificationSchema.index({ detectedCategory: 1 });

module.exports = mongoose.model('AiClassification', AiClassificationSchema);

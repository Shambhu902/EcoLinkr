const mongoose = require('mongoose');

const AiRiskAssessmentSchema = new mongoose.Schema(
  {
    transactionId: { type: String },
    riskScore: { type: Number, required: true },
    riskLevel: {
      type: String,
      enum: ['LOW_RISK', 'NEEDS_REVIEW', 'HIGH_RISK'],
      required: true,
    },
    flags: [{ type: String }],
    recommendedAction: { type: String },
    evaluatedFactors: {
      gpsDistanceMeters: { type: Number },
      hasPhotoEvidence: { type: Boolean },
      weightDiscrepancyPercent: { type: Number },
    },
  },
  {
    timestamps: true,
  }
);

AiRiskAssessmentSchema.index({ transactionId: 1 });
AiRiskAssessmentSchema.index({ riskLevel: 1 });

module.exports = mongoose.model('AiRiskAssessment', AiRiskAssessmentSchema);

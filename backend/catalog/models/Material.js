const mongoose = require('mongoose');

const MaterialSchema = new mongoose.Schema(
  {
    materialCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    categoryId: {
      type: String,
      required: true,
      trim: true,
    },
    categoryName: { type: String, required: true, trim: true },
    subcategoryId: { type: String, required: true, trim: true },
    subcategoryName: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    imageUrl: { type: String, default: '' },
    images: [{ type: String }],
    specifications: [
      {
        key: { type: String, required: true },
        value: { type: String, required: true },
      },
    ],
    acceptedConditions: [
      {
        type: String,
        enum: ['brandNew', 'working', 'minorFlaws', 'broken', 'scrapOnly'],
      },
    ],
    conditionMultipliers: {
      brandNew: { type: Number, default: 1.25 },
      working: { type: Number, default: 1.0 },
      minorFlaws: { type: Number, default: 0.75 },
      broken: { type: Number, default: 0.45 },
      scrapOnly: { type: Number, default: 0.25 },
    },
    hazardClassification: {
      type: String,
      enum: ['NONE', 'LOW', 'MODERATE', 'HIGH', 'CRITICAL'],
      default: 'LOW',
    },
    hazardousSubstances: [{ type: String }],
    recyclingMethod: {
      type: String,
      default: 'Hydrometallurgical extraction and mechanical disassembling',
    },
    safetyInstructions: [{ type: String }],
    unit: {
      type: String,
      enum: ['KG', 'UNIT'],
      default: 'KG',
    },
    basePricePerUnit: { type: Number, required: true, min: 0 },
    minWeightKg: { type: Number, default: 0.1 },
    maxWeightKg: { type: Number, default: 1000 },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

MaterialSchema.index({ categoryId: 1, subcategoryId: 1 });
MaterialSchema.index({ isActive: 1, name: 1 });
MaterialSchema.index({ name: 'text', description: 'text', materialCode: 'text' });

module.exports = mongoose.model('Material', MaterialSchema);

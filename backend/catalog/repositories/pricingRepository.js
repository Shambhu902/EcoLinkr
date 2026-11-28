const PricingRule = require('../models/PricingRule');
const PriceHistory = require('../models/PriceHistory');

class PricingRepository {
  async findRules(filter = {}) {
    return PricingRule.find(filter).populate('materialId').sort({ createdAt: -1 });
  }

  async findRecyclerRule(materialId, recyclerId) {
    const now = new Date();
    return PricingRule.findOne({
      materialId,
      recyclerId,
      isActive: true,
      $or: [{ effectiveTo: { $exists: false } }, { effectiveTo: { $gte: now } }],
    });
  }

  async findLocationRule(materialId, state, city) {
    const now = new Date();
    const query = {
      materialId,
      isActive: true,
      $or: [{ effectiveTo: { $exists: false } }, { effectiveTo: { $gte: now } }],
    };

    const locationConditions = [];
    if (city) locationConditions.push({ city: new RegExp(`^${city}$`, 'i') });
    if (state) locationConditions.push({ state: new RegExp(`^${state}$`, 'i') });

    if (locationConditions.length > 0) {
      query.$or = locationConditions;
    }

    return PricingRule.findOne(query);
  }

  async upsertRecyclerRule(data) {
    return PricingRule.findOneAndUpdate(
      { materialId: data.materialId, recyclerId: data.recyclerId },
      { $set: data },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );
  }

  async createLocationRule(data) {
    const rule = new PricingRule(data);
    return rule.save();
  }

  async logPriceChange(historyData) {
    const history = new PriceHistory(historyData);
    return history.save();
  }

  async getPriceHistory(materialId, limit = 20) {
    return PriceHistory.find({ materialId }).sort({ createdAt: -1 }).limit(limit);
  }
}

module.exports = new PricingRepository();

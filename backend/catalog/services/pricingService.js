const pricingRepo = require('../repositories/pricingRepository');
const materialRepo = require('../repositories/materialRepository');

class PricingService {
  async getAllPrices() {
    const materials = await materialRepo.findAll({ isActive: true });
    return materials.map((m) => {
      const multipliers = m.conditionMultipliers || {
        brandNew: 1.25,
        working: 1.0,
        minorFlaws: 0.75,
        broken: 0.45,
        scrapOnly: 0.25,
      };

      return {
        materialId: m._id,
        materialCode: m.materialCode,
        name: m.name,
        category: m.categoryName,
        categoryId: m.categoryId,
        subcategory: m.subcategoryName,
        unit: m.unit,
        basePrice: m.basePricePerUnit,
        workingPrice: Math.round(m.basePricePerUnit * (multipliers.working || 1.0)),
        scrapPrice: Math.round(m.basePricePerUnit * (multipliers.scrapOnly || 0.25)),
        brandNewPrice: Math.round(m.basePricePerUnit * (multipliers.brandNew || 1.25)),
      };
    });
  }

  async updateBasePrice(materialId, newPrice, reason = 'Market rate adjustment', changedBy = 'Admin') {
    const material = await materialRepo.findById(materialId);
    if (!material) {
      throw new Error('Material not found.');
    }

    const previousPrice = material.basePricePerUnit;
    material.basePricePerUnit = Number(newPrice);
    await material.save();

    const history = await pricingRepo.logPriceChange({
      materialId: material._id,
      materialName: material.name,
      materialCode: material.materialCode,
      previousPrice,
      newPrice: Number(newPrice),
      changedBy,
      reason,
      effectiveDate: new Date(),
    });

    return { material, history };
  }

  async getPriceHistory(materialId) {
    return pricingRepo.getPriceHistory(materialId);
  }

  async setRecyclerPricing(data) {
    const { materialId, recyclerId, recyclerName, customPricePerUnit, notes, effectiveTo } = data;
    const material = await materialRepo.findById(materialId);
    if (!material) {
      throw new Error('Material not found.');
    }

    return pricingRepo.upsertRecyclerRule({
      materialId,
      recyclerId,
      recyclerName: recyclerName || 'Recycler',
      customPricePerUnit: Number(customPricePerUnit),
      notes: notes || '',
      effectiveTo: effectiveTo ? new Date(effectiveTo) : undefined,
      isActive: true,
    });
  }

  async getRecyclerRules(recyclerId) {
    return pricingRepo.findRules({ recyclerId, isActive: true });
  }

  async createLocationPricing(data) {
    return pricingRepo.createLocationRule({
      materialId: data.materialId,
      state: data.state,
      city: data.city,
      locationMultiplier: Number(data.locationMultiplier) || 1.0,
      notes: data.notes || '',
      isActive: true,
    });
  }
}

module.exports = new PricingService();

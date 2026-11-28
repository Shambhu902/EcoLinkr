const materialRepo = require('../repositories/materialRepository');
const categoryRepo = require('../repositories/categoryRepository');
const pricingRepo = require('../repositories/pricingRepository');
const { calculateValuation } = require('../utils/valuationCalculator');

class CatalogService {
  async getCategories() {
    // 1. Fetch dynamic categories from Category collection
    const dynamicCategories = await categoryRepo.findAll(true);
    if (dynamicCategories && dynamicCategories.length > 0) {
      // Also enrich with material counts
      const materials = await materialRepo.findAll({ isActive: true });
      const counts = {};
      materials.forEach((m) => {
        counts[m.categoryId] = (counts[m.categoryId] || 0) + 1;
      });

      return dynamicCategories.map((c) => ({
        id: c.id,
        name: c.name,
        description: c.description,
        icon: c.icon,
        subcategories: c.subcategories,
        totalItems: counts[c.id] || 0,
      }));
    }

    // Fallback: derive categories from active materials if collection is initializing
    const materials = await materialRepo.findAll({ isActive: true });
    const categoryMap = {};

    materials.forEach((mat) => {
      if (!categoryMap[mat.categoryId]) {
        categoryMap[mat.categoryId] = {
          id: mat.categoryId,
          name: mat.categoryName,
          subcategories: {},
          totalItems: 0,
        };
      }
      categoryMap[mat.categoryId].totalItems += 1;
      if (!categoryMap[mat.categoryId].subcategories[mat.subcategoryId]) {
        categoryMap[mat.categoryId].subcategories[mat.subcategoryId] = {
          id: mat.subcategoryId,
          name: mat.subcategoryName,
          count: 0,
        };
      }
      categoryMap[mat.categoryId].subcategories[mat.subcategoryId].count += 1;
    });

    return Object.values(categoryMap).map((cat) => ({
      ...cat,
      subcategories: Object.values(cat.subcategories),
    }));
  }

  async createCategory(data) {
    const existing = await categoryRepo.findById(data.id);
    if (existing) {
      throw new Error(`Category with ID '${data.id}' already exists.`);
    }
    return categoryRepo.create(data);
  }

  async addSubcategory(categoryId, subcategoryData) {
    const category = await categoryRepo.findById(categoryId);
    if (!category) {
      throw new Error('Category not found.');
    }
    return categoryRepo.addSubcategory(categoryId, subcategoryData);
  }

  async getMaterials(query = {}) {
    const filter = { isActive: true };

    if (query.category) filter.categoryId = query.category;
    if (query.subcategory) filter.subcategoryId = query.subcategory;
    if (query.hazard) filter.hazardClassification = query.hazard.toUpperCase();
    if (query.unit) filter.unit = query.unit.toUpperCase();
    if (query.search) {
      query = { ...query, search: String(query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') };
      filter.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { description: { $regex: query.search, $options: 'i' } },
        { materialCode: { $regex: query.search, $options: 'i' } },
        { hazardousSubstances: { $regex: query.search, $options: 'i' } },
      ];
    }

    return materialRepo.findAll(filter);
  }

  async getMaterialById(id) {
    const material = await materialRepo.findById(id);
    if (!material) return null;

    const history = await pricingRepo.getPriceHistory(material._id, 10);
    return { material, priceHistory: history };
  }

  async createMaterial(data) {
    // Generate unique materialCode if not provided
    if (!data.materialCode) {
      const prefix = (data.categoryId || 'MAT').slice(0, 3).toUpperCase();
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      data.materialCode = `${prefix}-${randomSuffix}`;
    }

    const existingCode = await materialRepo.findByCode(data.materialCode);
    if (existingCode) {
      throw new Error(`Material with code '${data.materialCode}' already exists.`);
    }

    const material = await materialRepo.create(data);

    // Initial price log
    await pricingRepo.logPriceChange({
      materialId: material._id,
      materialName: material.name,
      materialCode: material.materialCode,
      previousPrice: material.basePricePerUnit,
      newPrice: material.basePricePerUnit,
      changedBy: data.createdBy || 'Admin',
      reason: 'Initial catalog creation',
    });

    return material;
  }

  async updateMaterial(id, updates) {
    const old = await materialRepo.findById(id);
    if (!old) return null;

    if (updates.basePricePerUnit !== undefined && updates.basePricePerUnit !== old.basePricePerUnit) {
      await pricingRepo.logPriceChange({
        materialId: old._id,
        materialName: old.name,
        materialCode: old.materialCode,
        previousPrice: old.basePricePerUnit,
        newPrice: Number(updates.basePricePerUnit),
        changedBy: updates.updatedBy || 'Admin',
        reason: updates.changeReason || 'Direct price update',
      });
    }

    return materialRepo.updateById(id, updates);
  }

  async deactivateMaterial(id) {
    return materialRepo.deactivate(id);
  }

  async calculateValuation(params) {
    let material = null;
    if (params.materialId) {
      material = await materialRepo.findById(params.materialId);
    } else if (params.materialCode) {
      material = await materialRepo.findByCode(params.materialCode);
    }

    if (!material) {
      throw new Error('Material not found for valuation.');
    }

    let recyclerRule = null;
    if (params.recyclerId) {
      recyclerRule = await pricingRepo.findRecyclerRule(material._id, params.recyclerId);
    }

    let locationRule = null;
    if (params.state || params.city) {
      locationRule = await pricingRepo.findLocationRule(material._id, params.state, params.city);
    }

    return calculateValuation({
      material,
      weight: params.weight,
      quantity: params.quantity,
      condition: params.condition,
      city: params.city,
      state: params.state,
      recyclerRule,
      locationRule,
    });
  }

  async getSafetyGuidelines() {
    return materialRepo.findAll(
      { isActive: true },
      { categoryId: 1, name: 1 }
    );
  }

  async getStats() {
    const totalMaterials = await materialRepo.count({ isActive: true });
    const categories = await materialRepo.distinctCategories();
    const criticalHazards = await materialRepo.count({ hazardClassification: 'CRITICAL', isActive: true });

    return {
      totalMaterials,
      totalCategories: categories.length,
      criticalHazardItems: criticalHazards,
    };
  }
}

module.exports = new CatalogService();

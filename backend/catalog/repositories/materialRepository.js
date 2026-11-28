const Material = require('../models/Material');

class MaterialRepository {
  async findAll(filter = {}, sort = { categoryId: 1, name: 1 }) {
    return Material.find(filter).sort(sort);
  }

  async findById(id) {
    return Material.findById(id);
  }

  async findByCode(materialCode) {
    return Material.findOne({ materialCode: materialCode.toUpperCase().trim() });
  }

  async create(materialData) {
    const material = new Material(materialData);
    return material.save();
  }

  async updateById(id, updates) {
    return Material.findByIdAndUpdate(id, { $set: updates }, { returnDocument: 'after', runValidators: true });
  }

  async deactivate(id) {
    return Material.findByIdAndUpdate(id, { $set: { isActive: false } }, { returnDocument: 'after' });
  }

  async count(filter = {}) {
    return Material.countDocuments(filter);
  }

  async distinctCategories() {
    return Material.distinct('categoryId', { isActive: true });
  }
}

module.exports = new MaterialRepository();

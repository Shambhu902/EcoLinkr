const Category = require('../models/Category');

class CategoryRepository {
  async findAll(activeOnly = true) {
    const filter = activeOnly ? { isActive: true } : {};
    return Category.find(filter).sort({ displayOrder: 1, name: 1 });
  }

  async findById(categoryId) {
    return Category.findOne({ id: categoryId.toLowerCase().trim() });
  }

  async create(categoryData) {
    const category = new Category(categoryData);
    return category.save();
  }

  async update(categoryId, updates) {
    return Category.findOneAndUpdate(
      { id: categoryId.toLowerCase().trim() },
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    );
  }

  async addSubcategory(categoryId, subcategoryData) {
    return Category.findOneAndUpdate(
      { id: categoryId.toLowerCase().trim() },
      { $push: { subcategories: subcategoryData } },
      { returnDocument: 'after' }
    );
  }

  async count(filter = {}) {
    return Category.countDocuments(filter);
  }
}

module.exports = new CategoryRepository();

const catalogService = require('../services/catalogService');
const { validateMaterialInput, validateCategoryInput, validateValuationInput } = require('../validators/catalogValidators');

class CatalogController {
  async getCategories(req, res) {
    try {
      const categories = await catalogService.getCategories();
      res.json({ success: true, count: categories.length, categories });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async createCategory(req, res) {
    try {
      const validation = validateCategoryInput(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ success: false, message: validation.errors.join(' ') });
      }
      const category = await catalogService.createCategory(req.body);
      res.status(201).json({ success: true, message: 'Category created successfully.', category });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async addSubcategory(req, res) {
    try {
      const { categoryId } = req.params;
      const category = await catalogService.addSubcategory(categoryId, req.body);
      res.status(201).json({ success: true, message: 'Subcategory added successfully.', category });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getMaterials(req, res) {
    try {
      const materials = await catalogService.getMaterials(req.query);
      res.json({ success: true, count: materials.length, materials });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getMaterialById(req, res) {
    try {
      const result = await catalogService.getMaterialById(req.params.id);
      if (!result) {
        return res.status(404).json({ success: false, message: 'Material not found.' });
      }
      res.json({ success: true, material: result.material, priceHistory: result.priceHistory });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async createMaterial(req, res) {
    try {
      const validation = validateMaterialInput(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ success: false, message: validation.errors.join(' ') });
      }
      const material = await catalogService.createMaterial(req.body);
      res.status(201).json({ success: true, message: 'Material created successfully.', material });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async updateMaterial(req, res) {
    try {
      const validation = validateMaterialInput(req.body, true);
      if (!validation.isValid) {
        return res.status(400).json({ success: false, message: validation.errors.join(' ') });
      }
      const material = await catalogService.updateMaterial(req.params.id, req.body);
      if (!material) {
        return res.status(404).json({ success: false, message: 'Material not found.' });
      }
      res.json({ success: true, message: 'Material updated successfully.', material });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async deactivateMaterial(req, res) {
    try {
      const material = await catalogService.deactivateMaterial(req.params.id);
      if (!material) {
        return res.status(404).json({ success: false, message: 'Material not found.' });
      }
      res.json({ success: true, message: 'Material deactivated successfully.' });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getValuation(req, res) {
    try {
      const validation = validateValuationInput(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ success: false, message: validation.errors.join(' ') });
      }
      const valuation = await catalogService.calculateValuation(req.body);
      res.json({ success: true, valuation });
    } catch (error) {
      const status = error.message.includes('not found') ? 404 : 500;
      res.status(status).json({ success: false, message: error.message });
    }
  }

  async getSafetyGuidelines(req, res) {
    try {
      const guidelines = await catalogService.getSafetyGuidelines();
      res.json({ success: true, count: guidelines.length, guidelines });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getStats(req, res) {
    try {
      const stats = await catalogService.getStats();
      res.json({ success: true, stats });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new CatalogController();

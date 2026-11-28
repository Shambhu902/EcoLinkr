const pricingService = require('../services/pricingService');

class PricingController {
  async getPricing(req, res) {
    try {
      const prices = await pricingService.getAllPrices();
      res.json({ success: true, count: prices.length, prices });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateBasePrice(req, res) {
    try {
      const { materialId } = req.params;
      const { basePricePerUnit, reason, changedBy } = req.body;
      if (basePricePerUnit === undefined || !(Number(basePricePerUnit) >= 0)) {
        return res.status(400).json({ success: false, message: 'Valid basePricePerUnit is required.' });
      }

      const result = await pricingService.updateBasePrice(
        materialId,
        basePricePerUnit,
        reason || 'Market rate adjustment',
        changedBy || 'Admin'
      );

      res.json({
        success: true,
        message: 'Base price updated and logged to history.',
        material: result.material,
        historyRecord: result.history,
      });
    } catch (error) {
      const status = error.message.includes('not found') ? 404 : 500;
      res.status(status).json({ success: false, message: error.message });
    }
  }

  async getPriceHistory(req, res) {
    try {
      const { materialId } = req.params;
      const history = await pricingService.getPriceHistory(materialId);
      res.json({ success: true, count: history.length, history });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async setRecyclerPricing(req, res) {
    try {
      const { materialId, recyclerId, customPricePerUnit } = req.body;
      if (customPricePerUnit !== undefined && !(Number(customPricePerUnit) >= 0)) {
        return res.status(400).json({ success: false, message: 'customPricePerUnit must be a non-negative number.' });
      }
      if (!materialId || !recyclerId || customPricePerUnit === undefined) {
        return res.status(400).json({
          success: false,
          message: 'materialId, recyclerId, and customPricePerUnit are required.',
        });
      }

      const rule = await pricingService.setRecyclerPricing(req.body);
      res.json({ success: true, message: 'Recycler custom pricing override saved.', rule });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getRecyclerPricing(req, res) {
    try {
      const { recyclerId } = req.params;
      const rules = await pricingService.getRecyclerRules(recyclerId);
      res.json({ success: true, count: rules.length, rules });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async setLocationPricing(req, res) {
    try {
      const m = Number(req.body?.locationMultiplier);
      if (!req.body?.materialId || !(m > 0 && m <= 5)) {
        return res.status(400).json({ success: false, message: 'materialId and a locationMultiplier between 0 and 5 are required.' });
      }
      const rule = await pricingService.createLocationPricing(req.body);
      res.status(201).json({ success: true, message: 'Location pricing rule saved.', rule });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new PricingController();

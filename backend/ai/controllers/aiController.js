const aiVisionService = require('../services/aiVisionService');
const aiPricingService = require('../services/aiPricingService');
const aiRiskService = require('../services/aiRiskService');
const { validateImageClassificationInput, validateFairnessInput } = require('../validators/aiValidators');

class AiController {
  async classifyImage(req, res) {
    try {
      const validation = validateImageClassificationInput(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ success: false, message: validation.errors.join(' ') });
      }

      const userId = req.headers['x-user-id'];
      const result = await aiVisionService.classifyImage({
        imageUrl: req.body.imageUrl,
        fileName: req.body.fileName,
        hints: req.body.hints,
        userId,
      });

      res.json({
        success: true,
        prediction: result.prediction,
        classificationId: result.classificationId,
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async submitClassificationFeedback(req, res) {
    try {
      const { id } = req.params;
      const { userConfirmed, userCorrectedCategory } = req.body;
      const record = await aiVisionService.recordFeedback(id, userConfirmed, userCorrectedCategory);
      res.json({ success: true, message: 'AI feedback recorded.', record });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  estimatePrice(req, res) {
    try {
      const estimation = aiPricingService.estimateMarketPrice(req.body);
      res.json({ success: true, estimation });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  checkFairness(req, res) {
    try {
      const validation = validateFairnessInput(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ success: false, message: validation.errors.join(' ') });
      }

      const fairness = aiPricingService.assessOfferFairness(req.body);
      res.json({ success: true, fairness });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async evaluateRiskScore(req, res) {
    try {
      const assessment = await aiRiskService.evaluateTransactionRisk(req.body);
      res.json({ success: true, assessment });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  getInsights(req, res) {
    try {
      const insights = aiRiskService.getPlatformInsights(req.body);
      res.json({ success: true, insights });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new AiController();

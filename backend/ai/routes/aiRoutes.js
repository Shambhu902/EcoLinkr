const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

// 1. Computer Vision & Material Identification
router.post('/classify-image', (req, res) => aiController.classifyImage(req, res));
router.post('/classify-image/:id/feedback', (req, res) => aiController.submitClassificationFeedback(req, res));

// 2. Price Estimation
router.post('/estimate', (req, res) => aiController.estimatePrice(req, res));

// 3. Fairness Assessment
router.post('/fairness', (req, res) => aiController.checkFairness(req, res));

// 4. Transaction Risk Evaluation
router.post('/risk-score', (req, res) => aiController.evaluateRiskScore(req, res));

// 5. Environmental & Platform Insights
router.post('/insights', (req, res) => aiController.getInsights(req, res));

module.exports = router;

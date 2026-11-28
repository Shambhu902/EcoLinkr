const express = require('express');
const router = express.Router();
const catalogController = require('../controllers/catalogController');
const pricingController = require('../controllers/pricingController');
const { requireRole, validateObjectIdParam, ownRecyclerOrAdmin } = require('../middleware/auth');

router.param('id', validateObjectIdParam);
router.param('materialId', validateObjectIdParam);

const adminOnly = requireRole('ADMIN');

// Categories & Dynamic Subcategories
router.get('/categories', (req, res) => catalogController.getCategories(req, res));
router.post('/categories', adminOnly, (req, res) => catalogController.createCategory(req, res));
router.post('/categories/:categoryId/subcategories', adminOnly, (req, res) => catalogController.addSubcategory(req, res));

// Materials CRUD
router.get('/materials', (req, res) => catalogController.getMaterials(req, res));
router.get('/materials/:id', (req, res) => catalogController.getMaterialById(req, res));
router.post('/materials', adminOnly, (req, res) => catalogController.createMaterial(req, res));
router.put('/materials/:id', adminOnly, (req, res) => catalogController.updateMaterial(req, res));
router.delete('/materials/:id', adminOnly, (req, res) => catalogController.deactivateMaterial(req, res));

// Material Valuation Engine
router.post('/valuation', (req, res) => catalogController.getValuation(req, res));

// Pricing Engine & Rates
router.get('/pricing', (req, res) => pricingController.getPricing(req, res));
router.put('/pricing/:materialId', adminOnly, (req, res) => pricingController.updateBasePrice(req, res));
router.get('/pricing/history/:materialId', (req, res) => pricingController.getPriceHistory(req, res));
router.post('/pricing/recycler-override', requireRole('ADMIN', 'RECYCLER'), ownRecyclerOrAdmin, (req, res) => pricingController.setRecyclerPricing(req, res));
router.get('/pricing/recycler/:recyclerId', (req, res) => pricingController.getRecyclerPricing(req, res));
router.post('/pricing/location', adminOnly, (req, res) => pricingController.setLocationPricing(req, res));

// Safety, Guidelines & Telemetry
router.get('/safety', (req, res) => catalogController.getSafetyGuidelines(req, res));
router.get('/stats', (req, res) => catalogController.getStats(req, res));

module.exports = router;

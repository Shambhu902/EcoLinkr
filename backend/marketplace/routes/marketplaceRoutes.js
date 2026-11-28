const express = require('express');
const router = express.Router();
const listingController = require('../controllers/listingController');
const offerController = require('../controllers/offerController');
const transactionController = require('../controllers/transactionController');
const paymentController = require('../controllers/paymentController');

const { requireAuth, requireRole, validateObjectIdParam, transactionParty } = require('../middleware/auth');

router.param('id', validateObjectIdParam);
router.param('transactionId', validateObjectIdParam);

// 1. Listings Endpoints
router.post('/listings', requireRole('COLLECTOR', 'ADMIN'), (req, res) => listingController.createListing(req, res));
router.get('/listings', (req, res) => listingController.getListings(req, res));
router.get('/listings/:id', (req, res) => listingController.getListingById(req, res));
router.put('/listings/:id', requireAuth, (req, res) => listingController.updateListing(req, res));
router.delete('/listings/:id', requireAuth, (req, res) => listingController.cancelListing(req, res));

// 2. Offers Endpoints
router.post('/offers', requireRole('RECYCLER'), (req, res) => offerController.submitOffer(req, res));
router.get('/offers', (req, res) => offerController.getOffers(req, res));
router.put('/offers/:id', requireRole('RECYCLER'), (req, res) => offerController.updateOffer(req, res));
router.post('/offers/:id/withdraw', requireRole('RECYCLER'), (req, res) => offerController.withdrawOffer(req, res));
router.post('/offers/:id/accept', requireRole('COLLECTOR'), (req, res) => transactionController.acceptOffer(req, res));
router.post('/offers/:id/reject', requireRole('COLLECTOR'), (req, res) => offerController.rejectOffer(req, res));

// 3. Transactions & Handover Endpoints
router.get('/transactions', requireAuth, (req, res) => transactionController.getTransactions(req, res));
router.get('/transactions/:id', requireAuth, transactionParty(['COLLECTOR','RECYCLER']), (req, res) => transactionController.getTransactionById(req, res));
router.post('/transactions/:id/verify-qr', requireAuth, transactionParty(['RECYCLER']), (req, res) => transactionController.verifyQr(req, res));
router.post('/transactions/:id/handover', requireAuth, transactionParty(['COLLECTOR','RECYCLER']), (req, res) => transactionController.submitHandoverEvidence(req, res));
router.post('/transactions/:id/confirm', requireAuth, transactionParty(['RECYCLER']), (req, res) => transactionController.confirmHandover(req, res));
router.put('/transactions/:id/complete', requireAuth, transactionParty(['RECYCLER']), (req, res) => transactionController.completeTransaction(req, res));
router.post('/transactions/:id/cancel', requireAuth, transactionParty(['COLLECTOR','RECYCLER']), (req, res) => transactionController.cancelTransaction(req, res));
router.post('/transactions/:id/dispute', requireAuth, transactionParty(['COLLECTOR','RECYCLER']), (req, res) => transactionController.disputeTransaction(req, res));

// 4. Payment Management Endpoints
router.get('/payments/status', (req, res) => paymentController.getProviderStatus(req, res));
router.get('/payments', requireAuth, (req, res) => paymentController.getPayments(req, res));
router.post('/payments/:transactionId/initiate', requireAuth, transactionParty(['RECYCLER']), (req, res) => paymentController.initiatePayment(req, res));
router.post('/payments/:transactionId/verify', requireAuth, transactionParty(['RECYCLER']), (req, res) => paymentController.verifyPayment(req, res));

// 5. Telemetry
router.get('/stats', requireRole('ADMIN'), (req, res) => transactionController.getMarketplaceStats(req, res));

module.exports = router;

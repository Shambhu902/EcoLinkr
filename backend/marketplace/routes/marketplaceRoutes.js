const express = require('express');
const router = express.Router();
const listingController = require('../controllers/listingController');
const offerController = require('../controllers/offerController');
const transactionController = require('../controllers/transactionController');
const paymentController = require('../controllers/paymentController');

// 1. Listings Endpoints
router.post('/listings', (req, res) => listingController.createListing(req, res));
router.get('/listings', (req, res) => listingController.getListings(req, res));
router.get('/listings/:id', (req, res) => listingController.getListingById(req, res));
router.put('/listings/:id', (req, res) => listingController.updateListing(req, res));
router.delete('/listings/:id', (req, res) => listingController.cancelListing(req, res));

// 2. Offers Endpoints
router.post('/offers', (req, res) => offerController.submitOffer(req, res));
router.get('/offers', (req, res) => offerController.getOffers(req, res));
router.put('/offers/:id', (req, res) => offerController.updateOffer(req, res));
router.post('/offers/:id/withdraw', (req, res) => offerController.withdrawOffer(req, res));
router.post('/offers/:id/accept', (req, res) => transactionController.acceptOffer(req, res));
router.post('/offers/:id/reject', (req, res) => offerController.rejectOffer(req, res));

// 3. Transactions & Handover Endpoints
router.get('/transactions', (req, res) => transactionController.getTransactions(req, res));
router.get('/transactions/:id', (req, res) => transactionController.getTransactionById(req, res));
router.post('/transactions/:id/verify-qr', (req, res) => transactionController.verifyQr(req, res));
router.post('/transactions/:id/handover', (req, res) => transactionController.submitHandoverEvidence(req, res));
router.post('/transactions/:id/confirm', (req, res) => transactionController.confirmHandover(req, res));
router.put('/transactions/:id/complete', (req, res) => transactionController.completeTransaction(req, res));
router.post('/transactions/:id/cancel', (req, res) => transactionController.cancelTransaction(req, res));
router.post('/transactions/:id/dispute', (req, res) => transactionController.disputeTransaction(req, res));

// 4. Payment Management Endpoints
router.get('/payments/status', (req, res) => paymentController.getProviderStatus(req, res));
router.get('/payments', (req, res) => paymentController.getPayments(req, res));
router.post('/payments/:transactionId/initiate', (req, res) => paymentController.initiatePayment(req, res));
router.post('/payments/:transactionId/verify', (req, res) => paymentController.verifyPayment(req, res));

// 5. Telemetry
router.get('/stats', (req, res) => transactionController.getMarketplaceStats(req, res));

module.exports = router;

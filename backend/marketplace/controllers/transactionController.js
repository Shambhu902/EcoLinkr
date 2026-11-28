const transactionService = require('../services/transactionService');
const { scopedQuery } = require('../middleware/auth');

class TransactionController {
  async acceptOffer(req, res) {
    try {
      const collectorId = req.headers['x-user-id'];
      const result = await transactionService.acceptOfferAndCreateTransaction(req.params.id, collectorId);
      res.status(result.alreadyExisted ? 200 : 201).json({
        success: true,
        message: result.alreadyExisted
          ? 'Transaction already exists for this offer.'
          : 'Offer accepted! Transaction initiated and QR code generated.',
        transaction: result.transaction,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getTransactions(req, res) {
    try {
      const transactions = await transactionService.getTransactions(scopedQuery(req));
      res.json({ success: true, count: transactions.length, transactions });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getTransactionById(req, res) {
    try {
      const result = await transactionService.getTransactionById(req.params.id);
      if (!result) {
        return res.status(404).json({ success: false, message: 'Transaction not found.' });
      }
      res.json({
        success: true,
        transaction: result.transaction,
        qrDataUrl: result.qrDataUrl,
        payment: result.payment,
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async verifyQr(req, res) {
    try {
      const { token } = req.body;
      if (!token) {
        return res.status(400).json({ success: false, message: 'QR verification token is required.' });
      }

      const actorInfo = {
        id: req.headers['x-user-id'],
        role: req.headers['x-user-role'] || 'RECYCLER',
      };

      const transaction = await transactionService.verifyQrCode(req.params.id, token, actorInfo);
      res.json({
        success: true,
        message: 'QR code successfully verified! Handover authenticated.',
        transaction,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async submitHandoverEvidence(req, res) {
    try {
      const actorInfo = {
        id: req.headers['x-user-id'],
        role: req.headers['x-user-role'] || req.body.actor,
      };

      const transaction = await transactionService.recordHandoverEvidence(req.params.id, req.body, actorInfo);
      res.json({ success: true, message: 'Handover evidence recorded.', transaction });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async confirmHandover(req, res) {
    try {
      const transaction = await transactionService.confirmRecyclerHandover(req.params.id, req.body);
      res.json({ success: true, message: 'Handover details confirmed by recycler.', transaction });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async completeTransaction(req, res) {
    try {
      const transaction = await transactionService.completeTransaction(req.params.id, req.body, {
        id: req.headers['x-user-id'],
        role: req.headers['x-user-role'],
      });
      res.json({ success: true, message: 'Transaction successfully completed!', transaction });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async cancelTransaction(req, res) {
    try {
      const actor = req.headers['x-user-role'] || req.body.actor || 'COLLECTOR';
      const transaction = await transactionService.cancelTransaction(req.params.id, req.body.reason, actor);
      res.json({ success: true, message: 'Transaction cancelled.', transaction });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async disputeTransaction(req, res) {
    try {
      const raisedBy = req.headers['x-user-role'] || req.body.raisedBy || 'COLLECTOR';
      const transaction = await transactionService.disputeTransaction(req.params.id, req.body.reason, raisedBy);
      res.json({ success: true, message: 'Dispute recorded.', transaction });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getMarketplaceStats(req, res) {
    try {
      const stats = await transactionService.getMarketplaceStats();
      res.json({ success: true, stats });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new TransactionController();

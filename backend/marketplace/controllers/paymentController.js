const paymentService = require('../services/paymentService');
const { scopedQuery } = require('../middleware/auth');

class PaymentController {
  getProviderStatus(_req, res) {
    const status = paymentService.getProviderStatus();
    res.json({ success: true, ...status });
  }

  async getPayments(req, res) {
    try {
      const payments = await paymentService.getPayments(scopedQuery(req));
      res.json({ success: true, count: payments.length, payments });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async initiatePayment(req, res) {
    try {
      const { transactionId } = req.params;
      const data = {
        ...req.body,
        actor: req.headers['x-user-role'] || 'RECYCLER',
      };
      const result = await paymentService.initiatePayment(transactionId, data);
      res.status(200).json({
        success: true,
        message: 'Payment order initiated.',
        payment: result.payment,
        order: result.order,
        providerInfo: result.providerInfo,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async verifyPayment(req, res) {
    try {
      const { transactionId } = req.params;
      const data = {
        ...req.body,
        actor: req.headers['x-user-role'] || 'RECYCLER',
      };
      const result = await paymentService.verifyAndRecordPayment(transactionId, data);
      res.json({
        success: true,
        message: 'Payment verified and settlement confirmed.',
        payment: result.payment,
        transaction: result.transaction,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}

module.exports = new PaymentController();

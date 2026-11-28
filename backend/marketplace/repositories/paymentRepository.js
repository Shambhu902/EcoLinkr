const Payment = require('../models/Payment');

class PaymentRepository {
  async findAll(filter = {}, sort = { createdAt: -1 }) {
    return Payment.find(filter).populate('transactionId').sort(sort);
  }

  async findById(id) {
    return Payment.findById(id).populate('transactionId');
  }

  async findByTransactionId(transactionId) {
    return Payment.findOne({ transactionId });
  }

  async findByReference(paymentReference) {
    return Payment.findOne({ paymentReference });
  }

  async create(data) {
    const payment = new Payment(data);
    return payment.save();
  }

  async updateById(id, updates) {
    return Payment.findByIdAndUpdate(id, { $set: updates }, { returnDocument: 'after', runValidators: true });
  }

  async updateByTransactionId(transactionId, updates) {
    return Payment.findOneAndUpdate({ transactionId }, { $set: updates }, { returnDocument: 'after', runValidators: true });
  }

  async count(filter = {}) {
    return Payment.countDocuments(filter);
  }
}

module.exports = new PaymentRepository();

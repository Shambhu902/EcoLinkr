const Transaction = require('../models/Transaction');

class TransactionRepository {
  async findAll(filter = {}, sort = { createdAt: -1 }) {
    return Transaction.find(filter)
      .populate('listingId')
      .populate('offerId')
      .sort(sort);
  }

  async findById(id) {
    return Transaction.findById(id)
      .populate('listingId')
      .populate('offerId');
  }

  async findByOfferId(offerId) {
    return Transaction.findOne({ offerId })
      .populate('listingId')
      .populate('offerId');
  }

  async create(data) {
    const txn = new Transaction(data);
    return txn.save();
  }

  async updateById(id, updates) {
    return Transaction.findByIdAndUpdate(id, { $set: updates }, { returnDocument: 'after', runValidators: true });
  }

  async count(filter = {}) {
    return Transaction.countDocuments(filter);
  }
}

module.exports = new TransactionRepository();

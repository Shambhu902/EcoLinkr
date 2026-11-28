const Listing = require('../models/Listing');

class ListingRepository {
  async findAll(filter = {}, sort = { createdAt: -1 }) {
    return Listing.find(filter).sort(sort);
  }

  async findById(id) {
    return Listing.findById(id);
  }

  async create(data) {
    const listing = new Listing(data);
    return listing.save();
  }

  async updateById(id, updates) {
    return Listing.findByIdAndUpdate(id, { $set: updates }, { returnDocument: 'after', runValidators: true });
  }

  async atomicLockForTransaction(listingId) {
    // Atomically transition from AVAILABLE or UNDER_OFFER to TRANSACTION_PENDING
    return Listing.findOneAndUpdate(
      {
        _id: listingId,
        status: { $in: ['AVAILABLE', 'UNDER_OFFER'] },
      },
      {
        $set: { status: 'TRANSACTION_PENDING' },
      },
      { returnDocument: 'after' }
    );
  }

  async count(filter = {}) {
    return Listing.countDocuments(filter);
  }
}

module.exports = new ListingRepository();

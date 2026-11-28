const Offer = require('../models/Offer');

class OfferRepository {
  async findAll(filter = {}, sort = { createdAt: -1 }) {
    return Offer.find(filter).populate('listingId').sort(sort);
  }

  async findById(id) {
    return Offer.findById(id).populate('listingId');
  }

  async findActiveByListingAndRecycler(listingId, recyclerId) {
    return Offer.findOne({ listingId, recyclerId, status: 'ACTIVE' });
  }

  async create(data) {
    const offer = new Offer(data);
    return offer.save();
  }

  async updateById(id, updates) {
    return Offer.findByIdAndUpdate(id, { $set: updates }, { returnDocument: 'after', runValidators: true });
  }

  async rejectOtherOffersForListing(listingId, acceptedOfferId) {
    return Offer.updateMany(
      {
        listingId,
        _id: { $ne: acceptedOfferId },
        status: 'ACTIVE',
      },
      {
        $set: { status: 'REJECTED' },
      }
    );
  }

  async count(filter = {}) {
    return Offer.countDocuments(filter);
  }
}

module.exports = new OfferRepository();

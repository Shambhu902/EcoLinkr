const offerRepo = require('../repositories/offerRepository');
const listingRepo = require('../repositories/listingRepository');

class OfferService {
  async submitOffer(data, recyclerInfo = {}) {
    const listingId = data.listingId;
    const recyclerId = recyclerInfo.id || data.recyclerId;

    const listing = await listingRepo.findById(listingId);
    if (!listing) {
      throw new Error('Listing not found.');
    }

    if (['TRANSACTION_PENDING', 'COMPLETED', 'CANCELLED', 'DRAFT'].includes(listing.status)) {
      throw new Error(`Cannot submit offer on listing with status ${listing.status}.`);
    }

    // Check for existing active offer from same recycler
    const existing = await offerRepo.findActiveByListingAndRecycler(listingId, recyclerId);
    if (existing) {
      existing.offeredPricePerUnit = Number(data.offeredPricePerUnit);
      existing.totalOfferedAmount = Number(data.totalOfferedAmount);
      if (data.message) existing.message = data.message;
      if (data.proposedPickupDate) existing.proposedPickupDate = new Date(data.proposedPickupDate);
      return existing.save();
    }

    const offer = await offerRepo.create({
      listingId,
      recyclerId,
      recyclerName: recyclerInfo.name || data.recyclerName || 'Certified Recycler',
      recyclerCompany: data.recyclerCompany || 'Eco Partner Recycler',
      recyclerLicense: data.recyclerLicense || 'CPCB-VERIFIED',
      recyclerVerificationStatus: 'VERIFIED',
      offeredPricePerUnit: Number(data.offeredPricePerUnit),
      totalOfferedAmount: Number(data.totalOfferedAmount),
      message: data.message || '',
      validityDays: Number(data.validityDays) || 7,
      proposedPickupDate: data.proposedPickupDate ? new Date(data.proposedPickupDate) : undefined,
      status: 'ACTIVE',
    });

    // Update listing status & offers count
    listing.offersCount = (listing.offersCount || 0) + 1;
    if (listing.status === 'AVAILABLE') {
      listing.status = 'UNDER_OFFER';
    }
    await listing.save();

    return offer;
  }

  async getOffers(query = {}) {
    const filter = {};
    if (query.listingId) filter.listingId = query.listingId;
    if (query.recyclerId) filter.recyclerId = query.recyclerId;
    if (query.status) filter.status = query.status;

    return offerRepo.findAll(filter);
  }

  async updateOffer(offerId, updates, recyclerId) {
    const offer = await offerRepo.findById(offerId);
    if (!offer) return null;

    if (recyclerId && offer.recyclerId !== recyclerId) {
      throw new Error('Unauthorized to modify this offer.');
    }

    if (offer.status !== 'ACTIVE') {
      throw new Error(`Cannot update offer with status ${offer.status}.`);
    }

    const safeUpdates = {};
    if (updates.offeredPricePerUnit !== undefined) safeUpdates.offeredPricePerUnit = Number(updates.offeredPricePerUnit);
    if (updates.totalOfferedAmount !== undefined) safeUpdates.totalOfferedAmount = Number(updates.totalOfferedAmount);
    if (updates.message !== undefined) safeUpdates.message = updates.message;
    if (updates.proposedPickupDate) safeUpdates.proposedPickupDate = new Date(updates.proposedPickupDate);

    return offerRepo.updateById(offerId, safeUpdates);
  }

  async withdrawOffer(offerId, recyclerId) {
    const offer = await offerRepo.findById(offerId);
    if (!offer) return null;

    if (recyclerId && offer.recyclerId !== recyclerId) {
      throw new Error('Unauthorized to withdraw this offer.');
    }

    if (offer.status !== 'ACTIVE') {
      throw new Error(`Cannot withdraw offer with status ${offer.status}.`);
    }

    return offerRepo.updateById(offerId, { status: 'WITHDRAWN' });
  }

  async rejectOffer(offerId, collectorId) {
    const offer = await offerRepo.findById(offerId);
    if (!offer) return null;

    const listing = await listingRepo.findById(offer.listingId);
    if (listing && collectorId && listing.collectorId !== collectorId) {
      throw new Error('Unauthorized to reject this offer.');
    }

    return offerRepo.updateById(offerId, { status: 'REJECTED' });
  }
}

module.exports = new OfferService();

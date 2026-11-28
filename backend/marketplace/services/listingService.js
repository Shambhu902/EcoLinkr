const listingRepo = require('../repositories/listingRepository');
const offerRepo = require('../repositories/offerRepository');

class ListingService {
  async createListing(data, collectorInfo = {}) {
    const collectorId = collectorInfo.id;
    if (!collectorId) {
      throw new Error('Collector ID is required to create a listing.');
    }

    const isDraft = data.isDraft === true || data.status === 'DRAFT';
    const status = isDraft ? 'DRAFT' : 'AVAILABLE';

    const listing = await listingRepo.create({
      collectorId,
      collectorName: collectorInfo.name || 'EcoLinkr Collector',
      collectorEmail: collectorInfo.email,
      collectorPhone: collectorInfo.phone || data.collectorPhone,
      title: data.title.trim(),
      categoryId: data.categoryId,
      categoryName: data.categoryName || 'General E-Waste',
      materialId: data.materialId,
      materialCode: data.materialCode,
      materialName: data.materialName || data.title,
      description: data.description || '',
      weight: Number(data.weight) || 1,
      quantity: Number(data.quantity) || 1,
      unit: data.unit || 'KG',
      condition: data.condition || 'working',
      estimatedValue: Number(data.estimatedValue) || 0,
      photos:
        data.photos && data.photos.length > 0
          ? data.photos
          : ['https://images.unsplash.com/photo-1511707171634-5f897ff025a5?auto=format&fit=crop&w=600&q=80'],
      location: data.location || {
        address: data.address || 'Connaught Place, New Delhi',
        city: data.city || 'New Delhi',
        state: data.state || 'Delhi',
        pincode: data.pincode || '110001',
        coordinates: data.coordinates || { lat: 28.6304, lng: 77.2177 },
      },
      status,
      isDraft,
      publishedAt: isDraft ? undefined : new Date(),
    });

    return listing;
  }

  async getListings(query = {}) {
    const filter = {};

    if (query.collectorId) {
      filter.collectorId = query.collectorId;
      if (query.status) {
        filter.status = query.status;
      }
    } else {
      // Public marketplace browsing
      if (query.status) {
        filter.status = query.status;
      } else {
        filter.status = { $in: ['AVAILABLE', 'UNDER_OFFER'] };
      }
    }

    if (query.category) filter.categoryId = query.category;
    if (query.condition) filter.condition = query.condition;
const esc = (v) => String(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (query.city) filter['location.city'] = new RegExp(`^${esc(query.city)}$`, 'i');
    if (query.state) filter['location.state'] = new RegExp(`^${esc(query.state)}$`, 'i');

    if (query.minWeight || query.maxWeight) {
      filter.weight = {};
      if (query.minWeight) filter.weight.$gte = Number(query.minWeight);
      if (query.maxWeight) filter.weight.$lte = Number(query.maxWeight);
    }

    if (query.search) {
      const q = esc(query.search);
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { categoryName: { $regex: q, $options: 'i' } },
        { materialName: { $regex: q, $options: 'i' } },
        { 'location.city': { $regex: q, $options: 'i' } },
      ];
    }

    return listingRepo.findAll(filter);
  }

  async getListingById(id) {
    const listing = await listingRepo.findById(id);
    if (!listing) return null;

    const offers = await offerRepo.findAll({ listingId: listing._id });
    return { listing, offers };
  }

  async updateListing(id, updates, userId, role) {
    const listing = await listingRepo.findById(id);
    if (!listing) return null;

    // Ensure non-admin users can only update their own listings
    if (role !== 'ADMIN' && listing.collectorId !== userId) {
      throw new Error('Unauthorized to modify this listing.');
    }

    if (['TRANSACTION_PENDING', 'COMPLETED'].includes(listing.status)) {
      throw new Error(`Cannot modify listing with active transaction or completed status (${listing.status}).`);
    }

    const allowed = [
      'title',
      'description',
      'weight',
      'quantity',
      'unit',
      'condition',
      'estimatedValue',
      'photos',
      'location',
      'status',
      'isDraft',
    ];

    const safeUpdates = {};
    for (const key of allowed) {
      if (updates[key] !== undefined) safeUpdates[key] = updates[key];
    }

    // Owners may only publish a draft or move between draft/available; everything else is system-driven
    if (safeUpdates.status !== undefined && !['DRAFT', 'AVAILABLE'].includes(safeUpdates.status)) {
      throw new Error('Listing status can only be changed to DRAFT or AVAILABLE.');
    }
    if (safeUpdates.status && listing.status !== 'DRAFT' && listing.status !== safeUpdates.status) {
      throw new Error(`Cannot change status of a ${listing.status} listing.`);
    }
    const { validateListingInput } = require('../validators/marketplaceValidators');
    const check = validateListingInput({ title: listing.title, categoryId: listing.categoryId, ...safeUpdates });
    if (!check.isValid) throw new Error(check.errors.join(' '));

    if (safeUpdates.status === 'AVAILABLE' && listing.status === 'DRAFT') {
      safeUpdates.publishedAt = new Date();
      safeUpdates.isDraft = false;
    }

    return listingRepo.updateById(id, safeUpdates);
  }

  async cancelListing(id, userId, role) {
    const listing = await listingRepo.findById(id);
    if (!listing) return null;

    if (role !== 'ADMIN' && listing.collectorId !== userId) {
      throw new Error('Unauthorized to cancel this listing.');
    }

    if (listing.status === 'COMPLETED') {
      throw new Error('Cannot cancel an already completed listing.');
    }
    if (listing.status === 'TRANSACTION_PENDING') {
      throw new Error('Cannot cancel a listing with an active transaction. Cancel the transaction first.');
    }
    if (listing.status === 'CANCELLED') {
      return listing;
    }

    return listingRepo.updateById(id, { status: 'CANCELLED' });
  }
}

module.exports = new ListingService();

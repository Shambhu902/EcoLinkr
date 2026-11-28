const listingService = require('../services/listingService');
const { validateListingInput } = require('../validators/marketplaceValidators');

class ListingController {
  async createListing(req, res) {
    try {
      const validation = validateListingInput(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ success: false, message: validation.errors.join(' ') });
      }

      const collectorInfo = {
        id: req.headers['x-user-id'] || req.body.collectorId,
        name: req.headers['x-user-name'] || req.body.collectorName,
        email: req.headers['x-user-email'] || req.body.collectorEmail,
        phone: req.body.collectorPhone,
      };

      const listing = await listingService.createListing(req.body, collectorInfo);
      res.status(201).json({ success: true, message: 'Listing created successfully.', listing });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getListings(req, res) {
    try {
      const listings = await listingService.getListings(req.query);
      res.json({ success: true, count: listings.length, listings });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getListingById(req, res) {
    try {
      const result = await listingService.getListingById(req.params.id);
      if (!result) {
        return res.status(404).json({ success: false, message: 'Listing not found.' });
      }
      res.json({ success: true, listing: result.listing, offers: result.offers });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateListing(req, res) {
    try {
      const userId = req.headers['x-user-id'];
      const listing = await listingService.updateListing(req.params.id, req.body, userId);
      if (!listing) {
        return res.status(404).json({ success: false, message: 'Listing not found.' });
      }
      res.json({ success: true, message: 'Listing updated.', listing });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async cancelListing(req, res) {
    try {
      const userId = req.headers['x-user-id'];
      const listing = await listingService.cancelListing(req.params.id, userId);
      if (!listing) {
        return res.status(404).json({ success: false, message: 'Listing not found.' });
      }
      res.json({ success: true, message: 'Listing cancelled.' });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}

module.exports = new ListingController();

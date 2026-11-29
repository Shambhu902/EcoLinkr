const offerService = require('../services/offerService');
const { validateOfferInput } = require('../validators/marketplaceValidators');

const AUTH_URL = (process.env.AUTH_SERVICE_URL || '').replace(/\/+$/, '');
if (!AUTH_URL) throw new Error('AUTH_SERVICE_URL must be set in the environment (.env).');

/** Returns the recycler's verificationStatus, or null if the auth service can't be reached. */
async function getRecyclerVerification(id) {
  try {
    const r = await fetch(`${AUTH_URL}/users/${id}`, { signal: AbortSignal.timeout(3000) });
    if (!r.ok) return null;
    const j = await r.json();
    return j?.user?.verificationStatus || null;
  } catch {
    return null;
  }
}

class OfferController {
  async submitOffer(req, res) {
    try {
      const data = {
        ...req.body,
        recyclerId: req.headers['x-user-id'],
      };

      const validation = validateOfferInput(data);
      if (!validation.isValid) {
        return res.status(400).json({ success: false, message: validation.errors.join(' ') });
      }

      const recyclerInfo = {
        id: req.headers['x-user-id'],
        name: req.headers['x-user-name'],
      };

      const verification = await getRecyclerVerification(recyclerInfo.id);
      if (verification && verification !== 'VERIFIED') {
        return res.status(403).json({
          success: false,
          message: `Only verified recyclers can submit offers. Your verification status is ${verification}.`,
        });
      }

      const offer = await offerService.submitOffer(data, recyclerInfo);
      res.status(201).json({ success: true, message: 'Offer submitted successfully.', offer });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getOffers(req, res) {
    try {
      const offers = await offerService.getOffers(req.query);
      res.json({ success: true, count: offers.length, offers });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateOffer(req, res) {
    try {
      const recyclerId = req.headers['x-user-id'];
      const offer = await offerService.updateOffer(req.params.id, req.body, recyclerId);
      if (!offer) {
        return res.status(404).json({ success: false, message: 'Offer not found.' });
      }
      res.json({ success: true, message: 'Offer updated successfully.', offer });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async withdrawOffer(req, res) {
    try {
      const recyclerId = req.headers['x-user-id'];
      const offer = await offerService.withdrawOffer(req.params.id, recyclerId);
      if (!offer) {
        return res.status(404).json({ success: false, message: 'Offer not found.' });
      }
      res.json({ success: true, message: 'Offer withdrawn successfully.', offer });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async rejectOffer(req, res) {
    try {
      const collectorId = req.headers['x-user-id'];
      const offer = await offerService.rejectOffer(req.params.id, collectorId);
      if (!offer) {
        return res.status(404).json({ success: false, message: 'Offer not found.' });
      }
      res.json({ success: true, message: 'Offer rejected.', offer });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}

module.exports = new OfferController();

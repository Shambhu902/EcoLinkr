const crypto = require('crypto');
const transactionRepo = require('../repositories/transactionRepository');
const offerRepo = require('../repositories/offerRepository');
const listingRepo = require('../repositories/listingRepository');
const paymentRepo = require('../repositories/paymentRepository');
const { generateQrToken, generateQrDataUrl, verifyQrToken } = require('../utils/qrUtils');
const { calculateDistanceMeters } = require('../utils/geoUtils');

class TransactionService {
  async acceptOfferAndCreateTransaction(offerId, collectorId) {
    const offer = await offerRepo.findById(offerId);
    if (!offer) {
      throw new Error('Offer not found.');
    }

    if (offer.status !== 'ACTIVE') {
      throw new Error(`Offer cannot be accepted because its status is ${offer.status}.`);
    }

    const listing = await listingRepo.findById(offer.listingId);
    if (!listing) {
      throw new Error('Associated listing not found.');
    }

    if (collectorId && listing.collectorId !== collectorId) {
      throw new Error('Unauthorized: only the listing owner can accept this offer.');
    }

    // Check if transaction already exists for this offer (Idempotency)
    const existingTxn = await transactionRepo.findByOfferId(offer._id);
    if (existingTxn) {
      return { transaction: existingTxn, alreadyExisted: true };
    }

    // Atomic race-condition prevention: lock the listing
    const lockedListing = await listingRepo.atomicLockForTransaction(listing._id);
    if (!lockedListing) {
      throw new Error('Listing is no longer available or another offer is being processed.');
    }

    // Mark offer as ACCEPTED
    offer.status = 'ACCEPTED';
    await offer.save();

    // Reject all other competing active offers on this listing
    await offerRepo.rejectOtherOffersForListing(listing._id, offer._id);

    // Generate unique transaction number & QR verification token
    const datePrefix = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const transactionNumber = `TXN-${datePrefix}-${randomSuffix}`;
    const qrCodeToken = generateQrToken();

    const transaction = await transactionRepo.create({
      transactionNumber,
      transactionId: transactionNumber,
      listingId: listing._id,
      offerId: offer._id,
      collectorId: listing.collectorId,
      collectorName: listing.collectorName,
      collectorPhone: listing.collectorPhone,
      recyclerId: offer.recyclerId,
      recyclerName: offer.recyclerName,
      recyclerCompany: offer.recyclerCompany,
      materialName: listing.title,
      agreedAmount: offer.totalOfferedAmount,
      agreedWeightOrUnits: listing.unit === 'UNIT' ? listing.quantity : listing.weight,
      unit: listing.unit,
      status: 'HANDOVER_PENDING',
      paymentStatus: 'UNPAID',
      handoverStatus: 'PENDING',
      verification: {
        qrCodeToken,
        qrGeneratedAt: new Date(),
        collectorConfirmed: false,
        recyclerConfirmed: false,
      },
      timeline: [
        {
          status: 'HANDOVER_PENDING',
          timestamp: new Date(),
          actor: 'COLLECTOR',
          notes: `Offer of ₹${offer.totalOfferedAmount} accepted. Awaiting physical handover.`,
        },
      ],
    });

    // Create an associated Payment tracking record in PENDING state
    const paymentReference = `PAY-${datePrefix}-${randomSuffix}`;
    await paymentRepo.create({
      paymentReference,
      transactionId: transaction._id,
      listingId: listing._id,
      collectorId: listing.collectorId,
      collectorName: listing.collectorName,
      recyclerId: offer.recyclerId,
      recyclerName: offer.recyclerName,
      amount: offer.totalOfferedAmount,
      status: 'PENDING',
      auditHistory: [
        {
          status: 'PENDING',
          timestamp: new Date(),
          actor: 'SYSTEM',
          notes: 'Payment record initialized upon offer acceptance.',
        },
      ],
    });

    return { transaction, alreadyExisted: false };
  }

  async getTransactions(query = {}) {
    const filter = {};
    if (query.collectorId) filter.collectorId = query.collectorId;
    if (query.recyclerId) filter.recyclerId = query.recyclerId;
    if (query.status) filter.status = query.status;

    return transactionRepo.findAll(filter);
  }

  async getTransactionById(id) {
    const transaction = await transactionRepo.findById(id);
    if (!transaction) return null;

    // Generate secure QR payload
    const qrPayload = JSON.stringify({
      txn: transaction.transactionNumber,
      token: transaction.verification.qrCodeToken,
      amount: transaction.agreedAmount,
      collector: transaction.collectorName,
      recycler: transaction.recyclerName,
    });

    const qrDataUrl = await generateQrDataUrl(qrPayload);
    const payment = await paymentRepo.findByTransactionId(transaction._id);

    return { transaction, qrDataUrl, payment };
  }

  async verifyQrCode(transactionId, token, actorInfo = {}) {
    const transaction = await transactionRepo.findById(transactionId);
    if (!transaction) {
      throw new Error('Transaction not found.');
    }

    const isValid = verifyQrToken(transaction.verification.qrCodeToken, token);
    if (!isValid) {
      throw new Error('Invalid cryptographic QR verification token.');
    }

    // Role check: Only the designated recycler or authorized party can verify QR
    if (actorInfo.id && actorInfo.id !== transaction.recyclerId && actorInfo.role !== 'ADMIN') {
      throw new Error('Unauthorized: only the designated recycler can verify this transaction QR.');
    }

    transaction.verification.qrVerifiedAt = new Date();
    transaction.handoverStatus = 'RECYCLER_SCANNED';
    transaction.status = 'HANDOVER_VERIFIED';
    transaction.timeline.push({
      status: 'HANDOVER_VERIFIED',
      timestamp: new Date(),
      actor: actorInfo.role || 'RECYCLER',
      notes: 'QR code verified at handover location by recycler.',
    });

    await transaction.save();
    return transaction;
  }

  async recordHandoverEvidence(transactionId, data, actorInfo = {}) {
    const transaction = await transactionRepo.findById(transactionId);
    if (!transaction) {
      throw new Error('Transaction not found.');
    }

    const actor = actorInfo.role || data.actor || 'COLLECTOR';
    const gpsData = {
      lat: Number(data.lat) || 28.6139,
      lng: Number(data.lng) || 77.2090,
      accuracyMeters: Number(data.accuracyMeters) || 10,
      timestamp: new Date(),
    };

    if (actor === 'COLLECTOR') {
      transaction.verification.collectorConfirmed = true;
      transaction.verification.collectorConfirmedAt = new Date();
      transaction.verification.collectorGps = gpsData;
    } else {
      transaction.verification.recyclerConfirmed = true;
      transaction.verification.recyclerConfirmedAt = new Date();
      transaction.verification.recyclerGps = gpsData;
    }

    if (data.photoUrl) {
      transaction.verification.photoEvidenceUrl = data.photoUrl;
    }

    // Calculate GPS separation distance between parties
    if (transaction.verification.collectorGps?.lat && transaction.verification.recyclerGps?.lat) {
      const dist = calculateDistanceMeters(
        transaction.verification.collectorGps.lat,
        transaction.verification.collectorGps.lng,
        transaction.verification.recyclerGps.lat,
        transaction.verification.recyclerGps.lng
      );
      transaction.verification.gpsDistanceMeters = dist;
    }

    transaction.timeline.push({
      status: transaction.status,
      timestamp: new Date(),
      actor,
      notes: `${actor} submitted GPS presence and handover evidence.`,
    });

    await transaction.save();
    return transaction;
  }

  async confirmRecyclerHandover(transactionId, data) {
    const transaction = await transactionRepo.findById(transactionId);
    if (!transaction) {
      throw new Error('Transaction not found.');
    }

    const actualWeight = Number(data.actualWeightMeasuredKg) || transaction.agreedWeightOrUnits;
    const actualAmount = Number(data.actualAmountPaid) || transaction.agreedAmount;

    transaction.verification.actualWeightMeasuredKg = actualWeight;
    transaction.verification.actualAmountPaid = actualAmount;
    transaction.verification.paymentMethod = data.paymentMethod || 'UPI';
    transaction.verification.paymentNotes = data.paymentNotes || '';
    transaction.verification.paymentReferenceId = data.paymentReferenceId || `REF-${Date.now()}`;
    transaction.verification.recyclerConfirmed = true;
    transaction.verification.recyclerConfirmedAt = new Date();

    transaction.status = 'RECYCLER_CONFIRMED';
    transaction.handoverStatus = 'VERIFIED';
    transaction.timeline.push({
      status: 'RECYCLER_CONFIRMED',
      timestamp: new Date(),
      actor: 'RECYCLER',
      notes: `Recycler verified weight (${actualWeight}kg) and recorded payment reference ${transaction.verification.paymentReferenceId}.`,
    });

    await transaction.save();

    // Update payment record to PROCESSING
    await paymentRepo.updateByTransactionId(transaction._id, {
      status: 'PROCESSING',
      amount: actualAmount,
      paymentMethod: data.paymentMethod || 'UPI',
      gatewayPaymentId: transaction.verification.paymentReferenceId,
    });

    return transaction;
  }

  async completeTransaction(transactionId, data = {}, actorInfo = {}) {
    const transaction = await transactionRepo.findById(transactionId);
    if (!transaction) {
      throw new Error('Transaction not found.');
    }

    if (transaction.status === 'COMPLETED') {
      throw new Error('This transaction is already completed.');
    }
    if (transaction.status === 'CANCELLED') {
      throw new Error('A cancelled transaction cannot be completed.');
    }
    const completable = ['HANDOVER_VERIFIED', 'RECYCLER_CONFIRMED', 'PAYMENT_PENDING'];
    const adminResolvingDispute = transaction.status === 'DISPUTED' && actorInfo.role === 'ADMIN';
    if (!completable.includes(transaction.status) && !adminResolvingDispute) {
      throw new Error('Handover must be verified (QR scan) before the transaction can be completed.');
    }
    if (data.actualAmountPaid !== undefined && !(Number(data.actualAmountPaid) >= 0)) {
      throw new Error('actualAmountPaid must be a non-negative number.');
    }
    if (data.actualAmountPaid !== undefined) {
      transaction.verification.actualAmountPaid = Number(data.actualAmountPaid);
    }
    if (data.paymentMethod) transaction.verification.paymentMethod = data.paymentMethod;
    if (data.paymentReferenceId) transaction.verification.paymentReferenceId = data.paymentReferenceId;
    if (data.actualWeightMeasuredKg !== undefined && Number(data.actualWeightMeasuredKg) > 0) {
      transaction.verification.actualWeightMeasuredKg = Number(data.actualWeightMeasuredKg);
    }

    transaction.status = 'COMPLETED';
    transaction.paymentStatus = 'PAID';
    transaction.verification.completionNotes = data.completionNotes || 'Transaction verified and settled successfully.';
    transaction.timeline.push({
      status: 'COMPLETED',
      timestamp: new Date(),
      actor: actorInfo.role || 'SYSTEM',
      notes: 'Handover and settlement completed. Digital certificate generated.',
    });

    await transaction.save();

    // Update listing to COMPLETED
    await listingRepo.updateById(transaction.listingId, { status: 'COMPLETED' });

    // Mark payment SUCCESS
    const payment = await paymentRepo.findByTransactionId(transaction._id);
    if (payment) {
      payment.status = 'SUCCESS';
      payment.paidAt = new Date();
      payment.auditHistory.push({
        status: 'SUCCESS',
        timestamp: new Date(),
        actor: 'SYSTEM',
        notes: 'Payment confirmed and credited.',
      });
      await payment.save();
    }

    return transaction;
  }

  async cancelTransaction(transactionId, reason, actor = 'COLLECTOR') {
    const transaction = await transactionRepo.findById(transactionId);
    if (!transaction) {
      throw new Error('Transaction not found.');
    }

    if (transaction.status === 'COMPLETED') {
      throw new Error('Cannot cancel an already completed transaction.');
    }
    if (transaction.status === 'CANCELLED') {
      throw new Error('This transaction is already cancelled.');
    }

    transaction.status = 'CANCELLED';
    transaction.cancellationReason = reason || 'Cancelled by participant';
    transaction.timeline.push({
      status: 'CANCELLED',
      timestamp: new Date(),
      actor,
      notes: `Transaction cancelled. Reason: ${reason || 'Not specified'}`,
    });

    await transaction.save();

    // Revert listing to AVAILABLE
    await listingRepo.updateById(transaction.listingId, { status: 'AVAILABLE' });

    return transaction;
  }

  async disputeTransaction(transactionId, reason, raisedBy = 'COLLECTOR') {
    const transaction = await transactionRepo.findById(transactionId);
    if (!transaction) {
      throw new Error('Transaction not found.');
    }

    if (['COMPLETED', 'CANCELLED'].includes(transaction.status)) {
      throw new Error(`Cannot raise a dispute on a ${transaction.status.toLowerCase()} transaction.`);
    }
    if (!reason || !String(reason).trim()) {
      throw new Error('A reason is required to raise a dispute.');
    }

    transaction.status = 'DISPUTED';
    transaction.disputeDetails = {
      raisedBy,
      reason,
      status: 'OPEN',
      resolutionNotes: '',
    };
    transaction.timeline.push({
      status: 'DISPUTED',
      timestamp: new Date(),
      actor: raisedBy,
      notes: `Dispute raised: ${reason}`,
    });

    await transaction.save();
    return transaction;
  }

  async getMarketplaceStats() {
    const [totalListings, activeListings, totalTransactions, completedTransactions] = await Promise.all([
      listingRepo.count(),
      listingRepo.count({ status: { $in: ['AVAILABLE', 'UNDER_OFFER'] } }),
      transactionRepo.count(),
      transactionRepo.count({ status: 'COMPLETED' }),
    ]);

    const completedTxns = await transactionRepo.findAll({ status: 'COMPLETED' });
    const totalVolumeKg = completedTxns.reduce(
      (acc, t) => acc + (t.verification?.actualWeightMeasuredKg || t.agreedWeightOrUnits || 0),
      0
    );
    const totalTransactionValue = completedTxns.reduce(
      (acc, t) => acc + (t.verification?.actualAmountPaid || t.agreedAmount || 0),
      0
    );

    return {
      totalListings,
      activeListings,
      totalTransactions,
      completedTransactions,
      totalVolumeKg: Math.round(totalVolumeKg * 10) / 10,
      totalTransactionValue: Math.round(totalTransactionValue),
    };
  }
}

module.exports = new TransactionService();

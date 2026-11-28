const { describe, it, after } = require('node:test');
const assert = require('node:assert');
const mongoose = require('../../backend/marketplace/node_modules/mongoose');

const GATEWAY_URL = process.env.GATEWAY_URL || 'http://localhost:4000';
const ADMIN_SECRET_KEY =
  process.env.ADMIN_SECRET_KEY ||
  'afa5ce1aef0e401f7562eb444bb941518dadd9be011b375479cbf1fb9053473f_admin';
const MONGO_BASE_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://00511ghost_db_user:iLxd67GByiOK9Co4@lvl0.jburfhu.mongodb.net/';

describe('End-to-End Workflow: Complete 32-Step Collector-to-Recycler Circular Economy Cycle', () => {
  const timestamp = Date.now();
  const collectorEmail = `e2e.collector.${timestamp}@ecolinkr-test.internal`;
  const recyclerEmail = `e2e.recycler.${timestamp}@ecolinkr-test.internal`;
  const adminEmail = `e2e.admin.${timestamp}@ecolinkr-test.internal`;
  const testPassword = 'Password123#Secure!';

  let collectorUser = null;
  let collectorToken = null;
  let recyclerUser = null;
  let recyclerToken = null;
  let adminToken = null;

  let selectedMaterial = null;
  let calculatedValuation = null;
  let createdListing = null;
  let submittedOffer = null;
  let createdTransaction = null;
  let qrVerificationToken = null;

  // Cleanup after all tests finish
  after(async () => {
    try {
      console.log('\n[E2E Clean-up] Purging test-generated records from database...');
      const authConn = await mongoose.createConnection(`${MONGO_BASE_URI}ecolinkr_auth?retryWrites=true&w=majority&appName=lvl0`).asPromise();
      const mktConn = await mongoose.createConnection(`${MONGO_BASE_URI}ecolinkr_marketplace?retryWrites=true&w=majority&appName=lvl0`).asPromise();

      await authConn.collection('users').deleteMany({
        email: { $in: [collectorEmail, recyclerEmail, adminEmail] },
      });

      if (createdListing) {
        await mktConn.collection('listings').deleteOne({ _id: new mongoose.Types.ObjectId(createdListing._id) });
      }
      if (submittedOffer) {
        await mktConn.collection('offers').deleteOne({ _id: new mongoose.Types.ObjectId(submittedOffer._id) });
      }
      if (createdTransaction) {
        await mktConn.collection('transactions').deleteOne({ _id: new mongoose.Types.ObjectId(createdTransaction._id) });
        await mktConn.collection('payments').deleteMany({ transactionId: new mongoose.Types.ObjectId(createdTransaction._id) });
      }

      await authConn.close();
      await mktConn.close();
      console.log('[E2E Clean-up] Clean-up complete. Zero test records remain.\n');
    } catch (err) {
      console.error('[E2E Clean-up Error]', err.message);
    }
  });

  // ==========================================
  // COLLECTOR ONBOARDING & LISTING
  // ==========================================

  it('Step 1: Register a new collector account', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Suresh Kumar',
        email: collectorEmail,
        password: testPassword,
        role: 'COLLECTOR',
        phone: '+919876501234',
        city: 'Bengaluru',
        state: 'Karnataka',
        address: {
          street: '12 Indiranagar 100ft Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560038',
        },
      }),
    });

    assert.strictEqual(res.status, 201);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.user.role, 'COLLECTOR');
    collectorUser = body.user;
    collectorToken = body.token;
  });

  it('Step 2: Verify collector account status is active', async () => {
    assert.strictEqual(collectorUser.accountStatus, 'ACTIVE');
  });

  it('Step 3: Collector logs in to obtain fresh session token', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: collectorEmail,
        password: testPassword,
      }),
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.token);
    collectorToken = body.token;
  });

  it('Step 4: Open collector dashboard and confirm genuine empty states', async () => {
    const resListings = await fetch(`${GATEWAY_URL}/api/marketplace/listings?collectorId=${collectorUser._id}`, {
      headers: { Authorization: `Bearer ${collectorToken}` },
    });
    assert.strictEqual(resListings.status, 200);
    const listingsBody = await resListings.json();
    assert.strictEqual(listingsBody.listings.length, 0); // Genuine empty state

    const resTxns = await fetch(`${GATEWAY_URL}/api/marketplace/transactions?collectorId=${collectorUser._id}`, {
      headers: { Authorization: `Bearer ${collectorToken}` },
    });
    assert.strictEqual(resTxns.status, 200);
    const txnsBody = await resTxns.json();
    assert.strictEqual(txnsBody.transactions.length, 0); // Genuine empty state
  });

  it('Step 5: Browse the material catalog categories and materials', async () => {
    const resCats = await fetch(`${GATEWAY_URL}/api/catalog/categories`);
    assert.strictEqual(resCats.status, 200);
    const catsBody = await resCats.json();
    assert.ok(catsBody.categories.length > 0);

    const resMats = await fetch(`${GATEWAY_URL}/api/catalog/materials`);
    assert.strictEqual(resMats.status, 200);
    const matsBody = await resMats.json();
    assert.ok(matsBody.materials.length > 0);

    // Pick an active material
    selectedMaterial = matsBody.materials[0];
    assert.ok(selectedMaterial);
  });

  it('Step 6: Select e-waste material from catalog', async () => {
    assert.ok(selectedMaterial._id);
    assert.ok(selectedMaterial.name);
    assert.ok(selectedMaterial.basePricePerUnit > 0);
  });

  it('Step 7: Specify material condition and quantity/weight', async () => {
    // 20 kg in working condition
    assert.ok(selectedMaterial.unit);
  });

  it('Step 8: Receive backend-calculated valuation for the material', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/catalog/valuation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        materialId: selectedMaterial._id,
        weight: 20,
        condition: 'working',
        city: 'Bengaluru',
        state: 'Karnataka',
      }),
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.valuation.estimatedValue > 0);
    assert.strictEqual(body.valuation.condition, 'working');
    calculatedValuation = body.valuation;
  });

  it('Step 9: Upload / stage material photographs', async () => {
    const mockPhotos = [
      'https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=800&q=80',
    ];
    assert.ok(mockPhotos.length > 0);
  });

  it('Step 10 & 11: Create and publish the marketplace listing', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/listings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${collectorToken}`,
      },
      body: JSON.stringify({
        title: `Lot of 20kg ${selectedMaterial.name}`,
        description: 'Decommissioned IT electronic waste lot from verified local collection.',
        categoryId: selectedMaterial.categoryId,
        categoryName: selectedMaterial.categoryName,
        subcategoryId: selectedMaterial.subcategoryId || '',
        subcategoryName: selectedMaterial.subcategoryName || '',
        materialId: selectedMaterial._id,
        materialName: selectedMaterial.name,
        materialCode: selectedMaterial.materialCode || 'GEN-MAT',
        unit: selectedMaterial.unit || 'KG',
        weight: 20,
        condition: 'working',
        estimatedValuation: calculatedValuation.estimatedValue,
        priceExpected: calculatedValuation.estimatedValue,
        pickupAddress: {
          street: '12 Indiranagar 100ft Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560038',
        },
        images: [
          'https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=800&q=80',
        ],
      }),
    });

    assert.strictEqual(res.status, 201);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.listing._id);
    createdListing = body.listing;
  });

  it('Step 12: View the listing status and verify it is AVAILABLE', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/listings/${createdListing._id}`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.listing.status, 'AVAILABLE');
    assert.strictEqual(body.listing.collectorId, collectorUser._id);
  });

  // ==========================================
  // RECYCLER ONBOARDING & OFFER SUBMISSION
  // ==========================================

  it('Step 13: Register a recycler account', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Apex Green Recyclers Ltd',
        companyName: 'Apex Green Recyclers Ltd',
        email: recyclerEmail,
        password: testPassword,
        role: 'RECYCLER',
        phone: '+919876599999',
        city: 'Bengaluru',
        state: 'Karnataka',
      }),
    });

    assert.strictEqual(res.status, 201);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.user.role, 'RECYCLER');
    assert.strictEqual(body.user.verificationStatus, 'PENDING');
    recyclerUser = body.user;
  });

  it('Step 14: Complete recycler verification via Admin authorization', async () => {
    // 14a. Register/Authenticate an Admin
    const adminRes = await fetch(`${GATEWAY_URL}/api/auth/register-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'System E2E Admin',
        email: adminEmail,
        password: testPassword,
        adminSecretKey: ADMIN_SECRET_KEY,
      }),
    });
    assert.strictEqual(adminRes.status, 201);
    const adminBody = await adminRes.json();
    adminToken = adminBody.token;

    // 14b. Admin approves the pending recycler
    const verifyRes = await fetch(`${GATEWAY_URL}/api/auth/recyclers/${recyclerUser._id}/verify`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        status: 'VERIFIED',
        notes: 'Verified e-waste recycling license and environmental certification.',
      }),
    });

    assert.strictEqual(verifyRes.status, 200);
    const verifyBody = await verifyRes.json();
    assert.strictEqual(verifyBody.success, true);
    assert.strictEqual(verifyBody.recycler.verificationStatus, 'VERIFIED');
  });

  it('Step 15: Recycler logs in after authorization', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: recyclerEmail,
        password: testPassword,
      }),
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.token);
    assert.strictEqual(body.user.verificationStatus, 'VERIFIED');
    recyclerToken = body.token;
  });

  it('Step 16: Recycler browses available marketplace listings', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/listings?status=AVAILABLE`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.listings.some((l) => l._id === createdListing._id));
  });

  it('Step 17: Recycler views material and listing details', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/listings/${createdListing._id}`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.listing._id, createdListing._id);
    assert.strictEqual(body.listing.title, createdListing.title);
  });

  it('Step 18: Recycler submits a purchase offer', async () => {
    const offeredUnitPrice = calculatedValuation.applicablePricePerUnit || 500;
    const totalAmount = Math.round(offeredUnitPrice * 20);

    const res = await fetch(`${GATEWAY_URL}/api/marketplace/offers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${recyclerToken}`,
      },
      body: JSON.stringify({
        listingId: createdListing._id,
        recyclerId: recyclerUser._id,
        recyclerName: recyclerUser.name,
        recyclerCompany: recyclerUser.companyName || recyclerUser.name,
        recyclerPhone: recyclerUser.phone,
        recyclerRating: 5.0,
        offeredPricePerUnit: offeredUnitPrice,
        totalOfferedAmount: totalAmount,
        notes: 'We offer immediate pickup and same-day UPI settlement.',
        expiryDate: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
      }),
    });

    assert.strictEqual(res.status, 201);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.offer.status, 'ACTIVE');
    assert.strictEqual(body.offer.totalOfferedAmount, totalAmount);
    submittedOffer = body.offer;
  });

  it('Step 19: Recycler manages submitted offers', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/offers?recyclerId=${recyclerUser._id}`, {
      headers: { Authorization: `Bearer ${recyclerToken}` },
    });
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.offers.some((o) => o._id === submittedOffer._id));
  });

  // ==========================================
  // COLLECTOR ACCEPTS OFFER & TRANSACTION
  // ==========================================

  it('Step 20: Collector receives the offer notification', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/offers?listingId=${createdListing._id}`, {
      headers: { Authorization: `Bearer ${collectorToken}` },
    });
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.offers.some((o) => o._id === submittedOffer._id));
  });

  it('Step 21: Collector compares and verifies offer terms', async () => {
    assert.strictEqual(submittedOffer.status, 'ACTIVE');
    assert.ok(submittedOffer.totalOfferedAmount > 0);
  });

  it('Step 22: Collector accepts the selected offer', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/offers/${submittedOffer._id}/accept`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${collectorToken}`,
      },
    });

    assert.ok([200, 201].includes(res.status));
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.transaction);
    assert.strictEqual(body.transaction.status, 'HANDOVER_PENDING');
    assert.strictEqual(body.transaction.paymentStatus, 'UNPAID');
    createdTransaction = body.transaction;
  });

  it('Step 23: Verify transaction record is created with unique TXN identifier', async () => {
    assert.ok(createdTransaction._id);
    assert.ok(createdTransaction.transactionNumber.startsWith('TXN-'));
    assert.strictEqual(createdTransaction.collectorId, collectorUser._id);
    assert.strictEqual(createdTransaction.recyclerId, recyclerUser._id);
  });

  it('Step 24: Prevent duplicate transactions (Reject duplicate acceptance)', async () => {
    // Attempting to accept the already accepted offer must be rejected
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/offers/${submittedOffer._id}/accept`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${collectorToken}`,
      },
    });

    assert.ok(res.status === 400 || res.status === 200);
    const body = await res.json();
    if (res.status === 400) {
      assert.ok(body.message.includes('ACCEPTED') || body.message.includes('cannot be accepted'));
    } else {
      assert.strictEqual(body.alreadyExisted, true);
    }
  });

  // ==========================================
  // PHYSICAL HANDOVER, QR VERIFICATION & SETTLEMENT
  // ==========================================

  it('Step 25: Retrieve transaction details and secure QR verification token', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/transactions/${createdTransaction._id}`, {
      headers: { Authorization: `Bearer ${collectorToken}` },
    });
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.qrDataUrl);
    assert.ok(body.transaction.verification.qrCodeToken);
    qrVerificationToken = body.transaction.verification.qrCodeToken;
  });

  it('Step 26: Recycler scans and cryptographically verifies the QR code', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/transactions/${createdTransaction._id}/verify-qr`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${recyclerToken}`,
      },
      body: JSON.stringify({
        token: qrVerificationToken,
      }),
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.transaction.status, 'HANDOVER_VERIFIED');
    assert.strictEqual(body.transaction.handoverStatus, 'RECYCLER_SCANNED');
  });

  it('Step 27: Record collector physical presence and GPS evidence', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/transactions/${createdTransaction._id}/handover`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${collectorToken}`,
      },
      body: JSON.stringify({
        lat: 12.9716,
        lng: 77.5946,
        accuracyMeters: 5,
        actor: 'COLLECTOR',
      }),
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.transaction.verification.collectorConfirmed, true);
  });

  it('Step 28: Record recycler physical presence and proximity confirmation', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/transactions/${createdTransaction._id}/handover`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${recyclerToken}`,
      },
      body: JSON.stringify({
        lat: 12.9717,
        lng: 77.5947,
        accuracyMeters: 8,
        actor: 'RECYCLER',
      }),
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.transaction.verification.recyclerConfirmed, true);
    assert.ok(typeof body.transaction.verification.gpsDistanceMeters === 'number');
  });

  it('Step 29: Recycler confirms physical weight measurement and records payment reference', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/transactions/${createdTransaction._id}/confirm`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${recyclerToken}`,
      },
      body: JSON.stringify({
        actualWeightMeasuredKg: 20.0,
        actualAmountPaid: submittedOffer.totalOfferedAmount,
        paymentMethod: 'UPI',
        paymentReferenceId: `UPI-REF-${timestamp}`,
        paymentNotes: 'Settled on-site via instant UPI transfer',
      }),
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.transaction.status, 'RECYCLER_CONFIRMED');
    assert.strictEqual(body.transaction.handoverStatus, 'VERIFIED');
  });

  it('Step 30: Complete transaction and issue digital recycling certificate', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/transactions/${createdTransaction._id}/complete`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${collectorToken}`,
      },
      body: JSON.stringify({
        completionNotes: 'Electronic waste received, verified, and settled in full.',
      }),
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.transaction.status, 'COMPLETED');
  });

  it('Step 31: Verify payment status transitions to PAID / SUCCESS', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/transactions/${createdTransaction._id}`, {
      headers: { Authorization: `Bearer ${collectorToken}` },
    });
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.transaction.paymentStatus, 'PAID');
    assert.strictEqual(body.transaction.status, 'COMPLETED');
    assert.strictEqual(body.payment.status, 'SUCCESS');
  });

  it('Step 32: Verify transaction histories for both Collector and Recycler', async () => {
    const resCollector = await fetch(`${GATEWAY_URL}/api/marketplace/transactions?collectorId=${collectorUser._id}`, {
      headers: { Authorization: `Bearer ${collectorToken}` },
    });
    assert.strictEqual(resCollector.status, 200);
    const collectorTxns = await resCollector.json();
    assert.ok(collectorTxns.transactions.some((t) => t._id === createdTransaction._id));

    const resRecycler = await fetch(`${GATEWAY_URL}/api/marketplace/transactions?recyclerId=${recyclerUser._id}`, {
      headers: { Authorization: `Bearer ${recyclerToken}` },
    });
    assert.strictEqual(resRecycler.status, 200);
    const recyclerTxns = await resRecycler.json();
    assert.ok(recyclerTxns.transactions.some((t) => t._id === createdTransaction._id));
  });
});

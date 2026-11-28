#!/usr/bin/env node
/**
 * EcoLinkr - Database Seeding System
 * 
 * Idempotent seeder that validates and upserts seed datasets into MongoDB Atlas / local instances.
 * Sources data from `/seed/*.json`.
 */

const fs = require('fs');
const path = require('path');
const mongoose = require(path.resolve(__dirname, '../backend/catalog/node_modules/mongoose'));
const bcrypt = require(path.resolve(__dirname, '../backend/auth/node_modules/bcrypt'));

const SEED_DIR = path.resolve(__dirname, '../seed');

// Base URI configuration
const DEFAULT_URI = 'mongodb+srv://00511ghost_db_user:iLxd67GByiOK9Co4@lvl0.jburfhu.mongodb.net/';
const rawUri = process.env.MONGODB_URI || DEFAULT_URI;

// Validation helpers
function validateCoordinates(coords, context) {
  if (!coords) return;
  const { lat, lng } = coords;
  if (typeof lat !== 'number' || isNaN(lat) || lat < -90 || lat > 90) {
    throw new Error(`[Validation Failed] ${context}: Invalid latitude (${lat}). Must be between -90 and +90.`);
  }
  if (typeof lng !== 'number' || isNaN(lng) || lng < -180 || lng > 180) {
    throw new Error(`[Validation Failed] ${context}: Invalid longitude (${lng}). Must be between -180 and +180.`);
  }
}

function validatePrice(price, context) {
  if (typeof price !== 'number' || isNaN(price) || price < 0) {
    throw new Error(`[Validation Failed] ${context}: Price/rate cannot be negative or invalid (got: ${price}).`);
  }
}

function validateRequired(obj, fields, context) {
  for (const field of fields) {
    if (obj[field] === undefined || obj[field] === null || obj[field] === '') {
      throw new Error(`[Validation Failed] ${context}: Missing required field '${field}'.`);
    }
  }
}

function loadSeedFile(filename) {
  const filePath = path.join(SEED_DIR, filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Seed file not found: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

async function runSeed() {
  console.log('='.repeat(70));
  console.log('🌱 ECOLINKR SEED SYSTEM - IDEMPOTENT SYNCHRONIZATION');
  console.log('='.repeat(70));

  // Initialize Summary Table
  const summary = {
    'Users (ecolinkr_auth)': { inserted: 0, updated: 0, skipped: 0 },
    'Categories (ecolinkr_catalog)': { inserted: 0, updated: 0, skipped: 0 },
    'Materials (ecolinkr_catalog)': { inserted: 0, updated: 0, skipped: 0 },
    'Pricing Rules (ecolinkr_catalog)': { inserted: 0, updated: 0, skipped: 0 },
    'Transactions (ecolinkr_marketplace)': { inserted: 0, updated: 0, skipped: 0 },
    'Payments (ecolinkr_marketplace)': { inserted: 0, updated: 0, skipped: 0 },
  };

  let authConn, catalogConn, marketConn;

  try {
    console.log('\n[1/7] Connecting to microservice databases...');
    authConn = await mongoose.createConnection(rawUri, { dbName: 'ecolinkr_auth', serverSelectionTimeoutMS: 8000 }).asPromise();
    catalogConn = await mongoose.createConnection(rawUri, { dbName: 'ecolinkr_catalog', serverSelectionTimeoutMS: 8000 }).asPromise();
    marketConn = await mongoose.createConnection(rawUri, { dbName: 'ecolinkr_marketplace', serverSelectionTimeoutMS: 8000 }).asPromise();
    console.log('✔ Connected to ecolinkr_auth, ecolinkr_catalog, ecolinkr_marketplace.');

    const UserCol = authConn.collection('users');
    const CategoryCol = catalogConn.collection('categories');
    const MaterialCol = catalogConn.collection('materials');
    const PricingRuleCol = catalogConn.collection('pricingrules');
    const TransactionCol = marketConn.collection('transactions');
    const PaymentCol = marketConn.collection('payments');

    // ----------------------------------------------------
    // 1. Seed Categories
    // ----------------------------------------------------
    console.log('\n[2/7] Validating and synchronizing Categories...');
    const categoriesData = loadSeedFile('categories.json');
    for (const cat of categoriesData) {
      validateRequired(cat, ['id', 'name', 'source', 'verified_on'], `Category [${cat.id}]`);
      if (cat.subcategories) {
        for (const sub of cat.subcategories) {
          validateRequired(sub, ['id', 'name', 'source', 'verified_on'], `Subcategory [${sub.id}]`);
        }
      }

      const res = await CategoryCol.updateOne(
        { id: cat.id },
        {
          $set: {
            name: cat.name,
            name_hi: cat.name_hi,
            name_mr: cat.name_mr,
            description: cat.description,
            icon: cat.icon || 'Box',
            displayOrder: cat.displayOrder || 0,
            hazardLevel: cat.hazardLevel,
            source: cat.source,
            verified_on: cat.verified_on,
            subcategories: cat.subcategories || [],
            isActive: true,
            updatedAt: new Date(),
          },
          $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0) summary['Categories (ecolinkr_catalog)'].inserted++;
      else if (res.modifiedCount > 0) summary['Categories (ecolinkr_catalog)'].updated++;
      else summary['Categories (ecolinkr_catalog)'].skipped++;
    }

    // ----------------------------------------------------
    // 2. Seed Materials
    // ----------------------------------------------------
    console.log('[3/7] Validating and synchronizing Materials...');
    const materialsData = loadSeedFile('materials.json');
    const materialIdMap = new Map();

    for (const mat of materialsData) {
      validateRequired(mat, ['materialCode', 'name', 'categoryId', 'unit', 'basePricePerUnit', 'source', 'verified_on'], `Material [${mat.materialCode}]`);
      validatePrice(mat.basePricePerUnit, `Material [${mat.materialCode}] base price`);

      const res = await MaterialCol.updateOne(
        { materialCode: mat.materialCode },
        {
          $set: {
            name: mat.name,
            name_hi: mat.name_hi,
            name_mr: mat.name_mr,
            categoryId: mat.categoryId,
            categoryName: mat.categoryName,
            subcategoryId: mat.subcategoryId,
            subcategoryName: mat.subcategoryName,
            description: mat.description,
            hazardClassification: mat.hazardClassification || 'LOW',
            unit: mat.unit,
            basePricePerUnit: mat.basePricePerUnit,
            minWeightKg: mat.minWeightKg || 0.1,
            maxWeightKg: mat.maxWeightKg || 1000,
            source: mat.source,
            verified_on: mat.verified_on,
            isMarketBenchmark: mat.isMarketBenchmark,
            isActive: true,
            updatedAt: new Date(),
          },
          $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0) summary['Materials (ecolinkr_catalog)'].inserted++;
      else if (res.modifiedCount > 0) summary['Materials (ecolinkr_catalog)'].updated++;
      else summary['Materials (ecolinkr_catalog)'].skipped++;

      const doc = await MaterialCol.findOne({ materialCode: mat.materialCode });
      if (doc) materialIdMap.set(mat.materialCode, doc._id);
    }

    // ----------------------------------------------------
    // 3. Seed Regional Prices & Recycler Rates
    // ----------------------------------------------------
    console.log('[4/7] Validating and synchronizing Pricing Rules...');
    const pricesData = loadSeedFile('prices.json');
    for (const pr of pricesData) {
      validateRequired(pr, ['materialCode', 'city', 'state', 'ratePerUnit', 'source', 'verified_on'], `Price [${pr.materialCode}-${pr.city}]`);
      validatePrice(pr.ratePerUnit, `Price [${pr.materialCode}-${pr.city}]`);

      const matId = materialIdMap.get(pr.materialCode);
      if (!matId) continue;

      const res = await PricingRuleCol.updateOne(
        { materialId: matId, city: pr.city, state: pr.state, recyclerId: null },
        {
          $set: {
            materialName: pr.materialName,
            customPricePerUnit: pr.ratePerUnit,
            effectiveFrom: new Date(pr.effectiveDate || Date.now()),
            isActive: true,
            notes: `Regional spot rate benchmark (${pr.source})`,
            source: pr.source,
            verified_on: pr.verified_on,
            updatedAt: new Date(),
          },
          $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0) summary['Pricing Rules (ecolinkr_catalog)'].inserted++;
      else if (res.modifiedCount > 0) summary['Pricing Rules (ecolinkr_catalog)'].updated++;
      else summary['Pricing Rules (ecolinkr_catalog)'].skipped++;
    }

    const recyclerRatesData = loadSeedFile('recycler_rates.json');
    for (const rr of recyclerRatesData) {
      validateRequired(rr, ['recyclerId', 'materialCode', 'offeredRatePerUnit', 'source', 'verified_on'], `Recycler Rate [${rr.recyclerId}-${rr.materialCode}]`);
      validatePrice(rr.offeredRatePerUnit, `Recycler Rate [${rr.recyclerId}-${rr.materialCode}]`);

      const matId = materialIdMap.get(rr.materialCode);
      if (!matId) continue;

      const res = await PricingRuleCol.updateOne(
        { materialId: matId, recyclerId: rr.recyclerId },
        {
          $set: {
            materialName: rr.materialName,
            recyclerName: rr.recyclerName,
            customPricePerUnit: rr.offeredRatePerUnit,
            effectiveFrom: new Date(rr.effectiveFrom || Date.now()),
            effectiveTo: new Date(rr.effectiveTo || Date.now()),
            isActive: true,
            notes: `Contract Offer: min ${rr.minQuantity} ${rr.unit}. Pickup: ${rr.pickupAvailable ? 'Yes' : 'No'}. ${rr.paymentTerms}`,
            source: rr.source,
            verified_on: rr.verified_on,
            updatedAt: new Date(),
          },
          $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0) summary['Pricing Rules (ecolinkr_catalog)'].inserted++;
      else if (res.modifiedCount > 0) summary['Pricing Rules (ecolinkr_catalog)'].updated++;
      else summary['Pricing Rules (ecolinkr_catalog)'].skipped++;
    }

    // ----------------------------------------------------
    // 4. Seed Users (Test Users, Recyclers, Collectors)
    // ----------------------------------------------------
    console.log('[5/7] Validating and synchronizing Users & Profiles...');
    const testUsersData = loadSeedFile('test_users.json');
    const recyclersData = loadSeedFile('recyclers.json');
    const collectorsData = loadSeedFile('collectors.json');

    const defaultSalt = await bcrypt.genSalt(10);
    const standardHashedPassword = await bcrypt.hash('Password123!', defaultSalt);

    // Seed Test Users
    for (const tu of testUsersData) {
      validateRequired(tu, ['name', 'email', 'role', 'source', 'verified_on'], `Test User [${tu.email}]`);
      if (tu.address && tu.address.coordinates) {
        validateCoordinates(tu.address.coordinates, `Test User [${tu.email}] coords`);
      }

      const hash = tu.passwordRaw ? await bcrypt.hash(tu.passwordRaw, defaultSalt) : standardHashedPassword;
      const res = await UserCol.updateOne(
        { email: tu.email.toLowerCase() },
        {
          $set: {
            name: tu.name,
            role: tu.role,
            phone: tu.phone,
            password: hash,
            preferredLanguage: tu.preferredLanguage || 'en',
            accountStatus: tu.accountStatus || 'ACTIVE',
            isEmailVerified: tu.isEmailVerified ?? true,
            isPhoneVerified: tu.isPhoneVerified ?? true,
            address: tu.address || {},
            companyName: tu.companyName,
            contactPerson: tu.contactPerson,
            registrationNumber: tu.registrationNumber,
            licenseNumber: tu.licenseNumber,
            facilityAddress: tu.facilityAddress,
            serviceRadiusKm: tu.serviceRadiusKm || 50,
            verificationStatus: tu.verificationStatus || 'VERIFIED',
            totalEarnings: tu.totalEarnings || 0,
            preferredPaymentMethod: tu.preferredPaymentMethod || 'UPI',
            paymentDetails: tu.paymentDetails || {},
            acceptedMaterials: tu.acceptedMaterials || [],
            source: tu.source,
            verified_on: tu.verified_on,
            updatedAt: new Date(),
          },
          $setOnInsert: { createdAt: new Date(), tokenVersion: 0 },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0) summary['Users (ecolinkr_auth)'].inserted++;
      else if (res.modifiedCount > 0) summary['Users (ecolinkr_auth)'].updated++;
      else summary['Users (ecolinkr_auth)'].skipped++;
    }

    // Seed Recyclers
    for (const rec of recyclersData) {
      validateRequired(rec, ['name', 'email', 'companyName', 'registrationNumber', 'source', 'verified_on'], `Recycler [${rec.name}]`);
      if (rec.address && rec.address.coordinates) {
        validateCoordinates(rec.address.coordinates, `Recycler [${rec.name}] coords`);
      }

      const res = await UserCol.updateOne(
        { email: rec.email.toLowerCase() },
        {
          $set: {
            name: rec.contactPerson || rec.name,
            role: 'RECYCLER',
            phone: rec.phone,
            password: standardHashedPassword,
            companyName: rec.companyName,
            contactPerson: rec.contactPerson,
            registrationNumber: rec.registrationNumber,
            licenseNumber: rec.licenseNumber,
            facilityAddress: `${rec.address.street}, ${rec.address.city}, ${rec.address.state} ${rec.address.pincode}`,
            serviceRadiusKm: 100,
            verificationStatus: rec.verificationStatus || 'VERIFIED',
            verifiedAt: new Date(rec.verifiedAt || Date.now()),
            verifiedBy: rec.verifiedBy,
            accountStatus: 'ACTIVE',
            isEmailVerified: true,
            isPhoneVerified: true,
            preferredLanguage: 'en',
            address: rec.address,
            acceptedMaterials: rec.materialsAccepted || [],
            source: rec.source,
            verified_on: rec.verified_on,
            updatedAt: new Date(),
          },
          $setOnInsert: { createdAt: new Date(), tokenVersion: 0 },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0) summary['Users (ecolinkr_auth)'].inserted++;
      else if (res.modifiedCount > 0) summary['Users (ecolinkr_auth)'].updated++;
      else summary['Users (ecolinkr_auth)'].skipped++;
    }

    // Seed Collectors
    for (const col of collectorsData) {
      validateRequired(col, ['name', 'email', 'city', 'source', 'verified_on'], `Collector [${col.name}]`);
      if (col.address && col.address.coordinates) {
        validateCoordinates(col.address.coordinates, `Collector [${col.name}] coords`);
      }

      const res = await UserCol.updateOne(
        { email: col.email.toLowerCase() },
        {
          $set: {
            name: col.name,
            role: 'COLLECTOR',
            phone: col.phone,
            password: standardHashedPassword,
            preferredLanguage: col.preferredLanguage || 'hi',
            accountStatus: 'ACTIVE',
            isEmailVerified: true,
            isPhoneVerified: true,
            address: col.address,
            totalEarnings: col.totalEarnings || 0,
            preferredPaymentMethod: col.preferredPaymentMethod || 'UPI',
            paymentDetails: col.paymentDetails || {},
            source: col.source,
            verified_on: col.verified_on,
            updatedAt: new Date(),
          },
          $setOnInsert: { createdAt: new Date(), tokenVersion: 0 },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0) summary['Users (ecolinkr_auth)'].inserted++;
      else if (res.modifiedCount > 0) summary['Users (ecolinkr_auth)'].updated++;
      else summary['Users (ecolinkr_auth)'].skipped++;
    }

    // ----------------------------------------------------
    // 5. Seed Transactions
    // ----------------------------------------------------
    console.log('[6/7] Validating and synchronizing Transactions...');
    const txnsData = loadSeedFile('transactions.json');
    const txnMap = new Map();

    for (const txn of txnsData) {
      validateRequired(txn, ['transactionNumber', 'collectorId', 'recyclerId', 'materialName', 'agreedAmount', 'source', 'verified_on'], `Transaction [${txn.transactionNumber}]`);
      validatePrice(txn.agreedAmount, `Transaction [${txn.transactionNumber}] agreed amount`);
      if (txn.verification && txn.verification.collectorGps) {
        validateCoordinates(txn.verification.collectorGps, `Transaction [${txn.transactionNumber}] collector GPS`);
      }
      if (txn.verification && txn.verification.recyclerGps) {
        validateCoordinates(txn.verification.recyclerGps, `Transaction [${txn.transactionNumber}] recycler GPS`);
      }

      const res = await TransactionCol.updateOne(
        { transactionNumber: txn.transactionNumber },
        {
          $set: {
            collectorId: txn.collectorId,
            collectorName: txn.collectorName,
            collectorPhone: txn.collectorPhone,
            recyclerId: txn.recyclerId,
            recyclerName: txn.recyclerName,
            recyclerCompany: txn.recyclerCompany,
            materialName: txn.materialName,
            agreedAmount: txn.agreedAmount,
            agreedWeightOrUnits: txn.agreedWeightOrUnits,
            unit: txn.unit,
            status: txn.status,
            paymentStatus: txn.paymentStatus,
            handoverStatus: txn.handoverStatus,
            verification: txn.verification,
            disputeDetails: txn.disputeDetails,
            completedAt: txn.completedAt ? new Date(txn.completedAt) : null,
            source: txn.source,
            verified_on: txn.verified_on,
            updatedAt: new Date(),
          },
          $setOnInsert: {
            offerId: new mongoose.Types.ObjectId(),
            listingId: new mongoose.Types.ObjectId(),
            createdAt: new Date(txn.createdAt || Date.now()),
          },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0) summary['Transactions (ecolinkr_marketplace)'].inserted++;
      else if (res.modifiedCount > 0) summary['Transactions (ecolinkr_marketplace)'].updated++;
      else summary['Transactions (ecolinkr_marketplace)'].skipped++;

      const doc = await TransactionCol.findOne({ transactionNumber: txn.transactionNumber });
      if (doc) txnMap.set(txn.transactionNumber, doc._id);
    }

    // ----------------------------------------------------
    // 6. Seed Payments / Ledger
    // ----------------------------------------------------
    console.log('[7/7] Validating and synchronizing Payments & Earnings Ledger...');
    const ledgerData = loadSeedFile('ledger.json');
    for (const leg of ledgerData) {
      validateRequired(leg, ['transactionNumber', 'collectorId', 'recyclerId', 'grossAmount', 'source', 'verified_on'], `Ledger Entry [${leg.ledgerEntryId}]`);
      validatePrice(leg.grossAmount, `Ledger Entry [${leg.ledgerEntryId}] gross amount`);

      const txnId = txnMap.get(leg.transactionNumber);

      const res = await PaymentCol.updateOne(
        { paymentReference: leg.paymentReference },
        {
          $set: {
            transactionId: txnId || new mongoose.Types.ObjectId(),
            transactionNumber: leg.transactionNumber,
            collectorId: leg.collectorId,
            collectorName: leg.collectorName,
            recyclerId: leg.recyclerId,
            recyclerName: leg.recyclerName,
            amount: leg.netAmountPaid,
            currency: leg.currency || 'INR',
            paymentMethod: leg.paymentMethod || 'UPI',
            paymentGatewayProvider: 'INTERNAL_ESCROW',
            status: leg.payoutStatus === 'SETTLED' ? 'SUCCESS' : 'PENDING',
            paidAt: leg.paidAt ? new Date(leg.paidAt) : null,
            source: leg.source,
            verified_on: leg.verified_on,
            updatedAt: new Date(),
          },
          $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0) summary['Payments (ecolinkr_marketplace)'].inserted++;
      else if (res.modifiedCount > 0) summary['Payments (ecolinkr_marketplace)'].updated++;
      else summary['Payments (ecolinkr_marketplace)'].skipped++;
    }

    // Print summary report
    console.log('\n' + '='.repeat(70));
    console.log('📊 SEED SYNCHRONIZATION SUMMARY');
    console.log('='.repeat(70));
    console.table(summary);
    console.log('\n✔ Database seeding completed successfully and idempotently.\n');

  } catch (error) {
    console.error('\n❌ SEED ERROR:', error.message);
    if (error.stack) console.error(error.stack);
    process.exit(1);
  } finally {
    if (authConn) await authConn.close();
    if (catalogConn) await catalogConn.close();
    if (marketConn) await marketConn.close();
  }
}

if (require.main === module) {
  runSeed().catch((err) => {
    console.error('Fatal execution error:', err);
    process.exit(1);
  });
}

module.exports = { runSeed };

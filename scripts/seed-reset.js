#!/usr/bin/env node
/**
 * EcoLinkr - Database Seed Reset Script
 * 
 * Cleans development/testing collections and re-runs the seed system.
 * STRICTLY GUARDED against execution in production environments.
 */

const path = require('path');
const mongoose = require(path.resolve(__dirname, '../backend/catalog/node_modules/mongoose'));
const { runSeed } = require('./seed');

// Base URI configuration
const DEFAULT_URI = 'mongodb+srv://00511ghost_db_user:iLxd67GByiOK9Co4@lvl0.jburfhu.mongodb.net/';
const rawUri = process.env.MONGODB_URI || DEFAULT_URI;

async function resetAndSeed() {
  // CRITICAL PRODUCTION GUARD
  const nodeEnv = (process.env.NODE_ENV || '').toLowerCase();
  const appEnv = (process.env.APP_ENV || '').toLowerCase();

  if (nodeEnv === 'production' || appEnv === 'production') {
    console.error('\n🚨 CRITICAL SECURITY ERROR: seed:reset is strictly prohibited in PRODUCTION environments!');
    process.exit(1);
  }

  console.log('='.repeat(70));
  console.log('🧹 ECOLINKR SEED RESET - PURGING AND RE-SEEDING (DEV/TEST ONLY)');
  console.log('='.repeat(70));

  let authConn, catalogConn, marketConn;

  try {
    console.log('\n[1/3] Connecting to microservices for collection cleanup...');
    authConn = await mongoose.createConnection(rawUri, { dbName: 'ecolinkr_auth', serverSelectionTimeoutMS: 8000 }).asPromise();
    catalogConn = await mongoose.createConnection(rawUri, { dbName: 'ecolinkr_catalog', serverSelectionTimeoutMS: 8000 }).asPromise();
    marketConn = await mongoose.createConnection(rawUri, { dbName: 'ecolinkr_marketplace', serverSelectionTimeoutMS: 8000 }).asPromise();

    console.log('[2/3] Purging seed-managed documents...');

    // Remove seeded users (test users, synthetic collectors, recyclers)
    const authDel = await authConn.collection('users').deleteMany({
      $or: [
        { email: /@ecolinkr\.test$/i },
        { email: /@synthetic\.ecolinkr\.in$/i },
        { source: /EcoLinkr/i }
      ]
    });
    console.log(`  - Removed ${authDel.deletedCount} seed users from ecolinkr_auth.users`);

    // Clear categories, materials, pricingrules
    const catDel = await catalogConn.collection('categories').deleteMany({ source: { $exists: true } });
    const matDel = await catalogConn.collection('materials').deleteMany({ source: { $exists: true } });
    const prDel = await catalogConn.collection('pricingrules').deleteMany({ source: { $exists: true } });
    console.log(`  - Removed ${catDel.deletedCount} categories, ${matDel.deletedCount} materials, ${prDel.deletedCount} pricing rules from ecolinkr_catalog`);

    // Clear transactions and payments
    const txnDel = await marketConn.collection('transactions').deleteMany({ source: { $exists: true } });
    const payDel = await marketConn.collection('payments').deleteMany({ source: { $exists: true } });
    console.log(`  - Removed ${txnDel.deletedCount} transactions, ${payDel.deletedCount} payments from ecolinkr_marketplace`);

    await authConn.close();
    await catalogConn.close();
    await marketConn.close();

    console.log('\n[3/3] Executing fresh idempotent re-seed...');
    await runSeed();

    console.log('✔ Reset and re-seeding completed successfully.');
  } catch (error) {
    console.error('\n❌ RESET ERROR:', error.message);
    if (error.stack) console.error(error.stack);
    process.exit(1);
  } finally {
    if (authConn && authConn.readyState) await authConn.close();
    if (catalogConn && catalogConn.readyState) await catalogConn.close();
    if (marketConn && marketConn.readyState) await marketConn.close();
  }
}

if (require.main === module) {
  resetAndSeed().catch((err) => {
    console.error('Fatal execution error:', err);
    process.exit(1);
  });
}

module.exports = { resetAndSeed };

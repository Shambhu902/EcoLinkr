const mongoose = require('mongoose');

const DEFAULT_DB_NAME = 'ecolinkr_marketplace';

async function connectDB() {
  const rawUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
  const dbName = process.env.MONGODB_DB_NAME || DEFAULT_DB_NAME;

  let connectionUri = rawUri;

  if (process.env.DB_PASSWORD && connectionUri.includes('<db_password>')) {
    connectionUri = connectionUri.replace('<db_password>', encodeURIComponent(process.env.DB_PASSWORD));
  }

  if (connectionUri.includes('<db_password>')) {
    console.warn(
      `[Marketplace DB] Notice: '<db_password>' placeholder detected in MONGODB_URI. Falling back to local MongoDB for development: mongodb://127.0.0.1:27017/${dbName}`
    );
    connectionUri = `mongodb://127.0.0.1:27017/${dbName}`;
  }

  try {
    const conn = await mongoose.connect(connectionUri, {
      dbName,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[Marketplace DB] Connected to MongoDB database: ${dbName}`);
    return conn;
  } catch (error) {
    console.error(`[Marketplace DB] MongoDB connection error: ${error.message}`);
    if (!connectionUri.includes('127.0.0.1') && !connectionUri.includes('localhost')) {
      console.warn(`[Marketplace DB] Attempting local MongoDB fallback at mongodb://127.0.0.1:27017/${dbName}...`);
      try {
        const localConn = await mongoose.connect(`mongodb://127.0.0.1:27017/${dbName}`, {
          maxPoolSize: 10,
          serverSelectionTimeoutMS: 3000,
        });
        console.log(`[Marketplace DB] Connected to local fallback database: ${dbName}`);
        return localConn;
      } catch (localErr) {
        console.error(`[Marketplace DB] Local fallback also failed: ${localErr.message}`);
      }
    }
    throw error;
  }
}

async function disconnectDB() {
  try {
    await mongoose.connection.close();
    console.log('[Marketplace DB] MongoDB connection closed gracefully');
  } catch (error) {
    console.error(`[Marketplace DB] Error during disconnect: ${error.message}`);
  }
}

module.exports = { connectDB, disconnectDB };

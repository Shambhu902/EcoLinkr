const mongoose = require('mongoose');

const DEFAULT_DB_NAME = 'ecolinkr_marketplace';

async function connectDB() {
  const rawUri = process.env.MONGODB_URI;
  if (!rawUri) throw new Error('MONGODB_URI must be set in the environment (.env).');
  const dbName = process.env.MONGODB_DB_NAME || DEFAULT_DB_NAME;

  let connectionUri = rawUri;

  if (process.env.DB_PASSWORD && connectionUri.includes('<db_password>')) {
    connectionUri = connectionUri.replace('<db_password>', encodeURIComponent(process.env.DB_PASSWORD));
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

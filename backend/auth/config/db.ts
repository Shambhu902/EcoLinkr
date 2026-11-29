import mongoose from 'mongoose';

const DEFAULT_DB_NAME = 'ecolinkr_auth';

export async function connectDB(): Promise<typeof mongoose> {
  const rawUri = process.env.MONGODB_URI;
  if (!rawUri) throw new Error('MONGODB_URI must be set in the environment (.env).');
  const dbName = process.env.MONGODB_DB_NAME || DEFAULT_DB_NAME;

  let connectionUri = rawUri;

  // Handle password substitution if DB_PASSWORD is provided in env
  if (process.env.DB_PASSWORD && connectionUri.includes('<db_password>')) {
    connectionUri = connectionUri.replace('<db_password>', encodeURIComponent(process.env.DB_PASSWORD));
  }


  try {
    const conn = await mongoose.connect(connectionUri, {
      dbName,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[Auth DB] Connected to MongoDB database: ${dbName}`);
    return conn;
  } catch (error: any) {
    console.error(`[Auth DB] MongoDB connection error: ${error.message}`);
    throw error;
  }
}

export async function disconnectDB(): Promise<void> {
  try {
    await mongoose.connection.close();
    console.log('[Auth DB] MongoDB connection closed gracefully');
  } catch (error: any) {
    console.error(`[Auth DB] Error during disconnect: ${error.message}`);
  }
}

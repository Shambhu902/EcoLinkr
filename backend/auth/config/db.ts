import mongoose from 'mongoose';

const DEFAULT_DB_NAME = 'ecolinkr_auth';

export async function connectDB(): Promise<typeof mongoose> {
  const rawUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
  const dbName = process.env.MONGODB_DB_NAME || DEFAULT_DB_NAME;

  let connectionUri = rawUri;

  // Handle password substitution if DB_PASSWORD is provided in env
  if (process.env.DB_PASSWORD && connectionUri.includes('<db_password>')) {
    connectionUri = connectionUri.replace('<db_password>', encodeURIComponent(process.env.DB_PASSWORD));
  }

  // Graceful fallback to local MongoDB if placeholder is still unresolved
  if (connectionUri.includes('<db_password>')) {
    console.warn(
      `[Auth DB] Notice: '<db_password>' placeholder detected in MONGODB_URI. Falling back to local MongoDB for development: mongodb://127.0.0.1:27017/${dbName}`
    );
    connectionUri = `mongodb://127.0.0.1:27017/${dbName}`;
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
    // If remote connection failed and wasn't local, try local fallback
    if (!connectionUri.includes('127.0.0.1') && !connectionUri.includes('localhost')) {
      console.warn(`[Auth DB] Attempting local MongoDB fallback at mongodb://127.0.0.1:27017/${dbName}...`);
      try {
        const localConn = await mongoose.connect(`mongodb://127.0.0.1:27017/${dbName}`, {
          maxPoolSize: 10,
          serverSelectionTimeoutMS: 3000,
        });
        console.log(`[Auth DB] Connected to local fallback database: ${dbName}`);
        return localConn;
      } catch (localErr: any) {
        console.error(`[Auth DB] Local fallback also failed: ${localErr.message}`);
      }
    }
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

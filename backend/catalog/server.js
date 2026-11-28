const dotenv = require('dotenv');
dotenv.config();

const app = require('./app');
const { connectDB, disconnectDB } = require('./config/db');
const { seedCatalog } = require('./seed');

const PORT = Number(process.env.PORT || 6000);

async function startServer() {
  try {
    await connectDB();
    await seedCatalog();

    const server = app.listen(PORT, () => {
      console.log(`[Catalog] Service is running on port ${PORT}`);
    });

    const handleShutdown = async (signal) => {
      console.log(`[Catalog] Received ${signal}. Initiating graceful shutdown...`);
      server.close(async () => {
        await disconnectDB();
        console.log('[Catalog] HTTP server and database connections closed.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => handleShutdown('SIGINT'));
    process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  } catch (error) {
    console.error('[Catalog] Failed to start Catalog service:', error);
    process.exit(1);
  }
}

startServer();

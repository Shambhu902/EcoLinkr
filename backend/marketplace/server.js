const dotenv = require('dotenv');
dotenv.config();

const app = require('./app');
const { connectDB, disconnectDB } = require('./config/db');
const { seedMarketplace } = require('./seed');

const PORT = Number(process.env.PORT || 7000);

async function startServer() {
  try {
    await connectDB();
    await seedMarketplace();

    const server = app.listen(PORT, () => {
      console.log(`[Marketplace] Service is running on port ${PORT}`);
    });

    const handleShutdown = async (signal) => {
      console.log(`[Marketplace] Received ${signal}. Initiating graceful shutdown...`);
      server.close(async () => {
        await disconnectDB();
        console.log('[Marketplace] HTTP server and database connections closed.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => handleShutdown('SIGINT'));
    process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  } catch (error) {
    console.error('[Marketplace] Failed to start Marketplace service:', error);
    process.exit(1);
  }
}

startServer();

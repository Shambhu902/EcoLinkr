const app = require('./app');
const config = require('./config/env');

const server = app.listen(config.PORT, () => {
  console.log(`[Gateway] API Gateway running on port ${config.PORT}`);
  console.log(`- Auth Service Target: ${config.AUTH_SERVICE_URL}`);
  console.log(`- Catalog Service Target: ${config.CATALOG_SERVICE_URL}`);
  console.log(`- Marketplace Service Target: ${config.MARKETPLACE_SERVICE_URL}`);
  console.log(`- Maps Service Target: ${config.MAPS_SERVICE_URL}`);
  console.log(`- AI Service Target: ${config.AI_SERVICE_URL}`);
});

const handleShutdown = (signal) => {
  console.log(`[Gateway] Received ${signal}. Shutting down proxy connections...`);
  server.close(() => {
    console.log('[Gateway] Server closed gracefully.');
    process.exit(0);
  });
};

process.on('SIGINT', () => handleShutdown('SIGINT'));
process.on('SIGTERM', () => handleShutdown('SIGTERM'));

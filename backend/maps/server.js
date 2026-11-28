const app = require('./app');
const config = require('./config/env');

const server = app.listen(config.PORT, () => {
  console.log(`[Maps] Service is running on port ${config.PORT}`);
  if (!config.MAPTILER_API_KEY) console.warn('[Maps] MAPTILER_API_KEY is not set; map endpoints will return 503.');
});

const shutdown = (signal) => {
  console.log(`[Maps] Received ${signal}. Shutting down...`);
  server.close(() => process.exit(0));
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

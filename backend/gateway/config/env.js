const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', '.env') });

module.exports = {
  PORT: Number(process.env.PORT || 4000),
  JWT_SECRET: process.env.JWT_SECRET || 'ecolinkr_super_secret_jwt_key_2026_dev_env',
  AUTH_SERVICE_URL: process.env.AUTH_SERVICE_URL || 'http://localhost:3000',
  CATALOG_SERVICE_URL: process.env.CATALOG_SERVICE_URL || 'http://localhost:6000',
  MARKETPLACE_SERVICE_URL: process.env.MARKETPLACE_SERVICE_URL || 'http://localhost:7000',
  MAPS_SERVICE_URL: process.env.MAPS_SERVICE_URL || 'http://localhost:8000',
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || 'http://localhost:5000',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  REQUEST_TIMEOUT_MS: Number(process.env.REQUEST_TIMEOUT_MS || 15000),
};

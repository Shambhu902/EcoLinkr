const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const NODE_ENV = process.env.NODE_ENV || 'development';
const DEV_JWT_SECRET = 'ecolinkr_super_secret_jwt_key_2026_dev_env';

if (NODE_ENV === 'production') {
  const s = process.env.JWT_SECRET;
  if (!s || s === DEV_JWT_SECRET || s.length < 32) {
    throw new Error('JWT_SECRET must be set to a strong, unique value (>= 32 chars) in production.');
  }
}

module.exports = {
  NODE_ENV,
  // Set when running behind a reverse proxy / load balancer so rate limiting sees real client IPs
  TRUST_PROXY: process.env.TRUST_PROXY,
  PORT: Number(process.env.PORT || 4000),
  JWT_SECRET: process.env.JWT_SECRET || DEV_JWT_SECRET,
  AUTH_SERVICE_URL: process.env.AUTH_SERVICE_URL || 'http://localhost:3000',
  CATALOG_SERVICE_URL: process.env.CATALOG_SERVICE_URL || 'http://localhost:6000',
  MARKETPLACE_SERVICE_URL: process.env.MARKETPLACE_SERVICE_URL || 'http://localhost:7000',
  MAPS_SERVICE_URL: process.env.MAPS_SERVICE_URL || 'http://localhost:8000',
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || 'http://localhost:5000',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '',
  REQUEST_TIMEOUT_MS: Number(process.env.REQUEST_TIMEOUT_MS || 15000),
};

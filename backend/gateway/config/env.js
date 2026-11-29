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

function requireUrl(name) {
  const v = process.env[name];
  if (!v) throw new Error(`${name} must be set in the environment (.env).`);
  try {
    new URL(v);
  } catch {
    throw new Error(`${name} is not a valid URL: "${v}"`);
  }
  return v.trim().replace(/\/+$/, '');
}

module.exports = {
  NODE_ENV,
  // Set when running behind a reverse proxy / load balancer so rate limiting sees real client IPs
  TRUST_PROXY: process.env.TRUST_PROXY,
  PORT: Number(process.env.PORT || 4000),
  JWT_SECRET: process.env.JWT_SECRET || DEV_JWT_SECRET,
  AUTH_SERVICE_URL: requireUrl('AUTH_SERVICE_URL'),
  CATALOG_SERVICE_URL: requireUrl('CATALOG_SERVICE_URL'),
  MARKETPLACE_SERVICE_URL: requireUrl('MARKETPLACE_SERVICE_URL'),
  MAPS_SERVICE_URL: requireUrl('MAPS_SERVICE_URL'),
  AI_SERVICE_URL: requireUrl('AI_SERVICE_URL'),
  CORS_ORIGIN: process.env.CORS_ORIGIN || '',
  REQUEST_TIMEOUT_MS: Number(process.env.REQUEST_TIMEOUT_MS || 15000),
};

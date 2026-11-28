const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const MAPTILER_BASE_URL = (process.env.MAPTILER_BASE_URL || 'https://api.maptiler.com/geocoding').replace(/\/+$/, '');

module.exports = {
  PORT: Number(process.env.PORT || 8000),
  MAPTILER_API_KEY: process.env.MAPTILER_API_KEY || '',
  MAPTILER_BASE_URL,
  // Origin hosting tiles/fonts/sprites/styles (derived from the geocoding URL by default)
  MAPTILER_ORIGIN: process.env.MAPTILER_ORIGIN || new URL(MAPTILER_BASE_URL).origin,
  MAPS_PUBLIC_URL: (process.env.MAPS_PUBLIC_URL || 'http://localhost:4000/api/maps').replace(/\/+$/, ''),
  MAP_STYLE: process.env.MAP_STYLE || 'streets-v2',
  UPSTREAM_TIMEOUT_MS: Number(process.env.UPSTREAM_TIMEOUT_MS || 10000),
};

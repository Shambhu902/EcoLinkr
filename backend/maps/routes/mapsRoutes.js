const express = require('express');
const svc = require('../services/mapsService');

const router = express.Router();
const num = (v) => (v === undefined || v === '' ? NaN : Number(v));
const validCoord = (lat, lng) => Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

// GET /geocode?q=...&limit=5[&lat=&lng=]  (lat/lng bias results toward the caller)
router.get('/geocode', wrap(async (req, res) => {
  const lat = num(req.query.lat);
  const lng = num(req.query.lng);
  const places = await svc.searchPlaces(req.query.q, {
    limit: Number(req.query.limit) || 5,
    proximity: validCoord(lat, lng) ? { lat, lng } : undefined,
  });
  res.json({ success: true, places });
}));

// GET /reverse?lat=&lng=
router.get('/reverse', wrap(async (req, res) => {
  const lat = num(req.query.lat);
  const lng = num(req.query.lng);
  if (!validCoord(lat, lng)) return res.status(400).json({ success: false, message: 'Valid lat and lng are required.' });
  res.json({ success: true, place: await svc.reverseGeocode({ lat, lng }) });
}));

// GET /distance?fromLat=&fromLng=&toLat=&toLng=  -> great-circle km
router.get('/distance', (req, res) => {
  const [a, b, c, d] = ['fromLat', 'fromLng', 'toLat', 'toLng'].map((k) => num(req.query[k]));
  if (!validCoord(a, b) || !validCoord(c, d)) {
    return res.status(400).json({ success: false, message: 'Valid fromLat, fromLng, toLat, toLng are required.' });
  }
  res.json({ success: true, km: svc.haversineKm({ lat: a, lng: b }, { lat: c, lng: d }) });
});

/**
 * Public base URL of this service as the browser sees it. Derived from the forwarded host/proto set by the
 * gateway so a wrong/missing MAPS_PUBLIC_URL can't produce dead tile URLs; the env value is only a fallback.
 */
function publicUrl(req) {
  const first = (v) => String(v || '').split(',')[0].trim();
  const host = first(req.headers['x-forwarded-host']);
  if (!/^[a-z0-9.-]+(:\d+)?$/i.test(host)) return undefined; // missing or malformed -> env fallback
  const proto = first(req.headers['x-forwarded-proto']) === 'http' ? 'http' : 'https';
  return `${proto}://${host}/api/maps`;
}

// GET /style.json  -> MapLibre style whose tile/font/sprite URLs go through /p/*
router.get('/style.json', wrap(async (req, res) => {
  res.set('Cache-Control', 'public, max-age=3600');
  res.vary('X-Forwarded-Host');
  res.json(await svc.getStyle(req.query.style, publicUrl(req)));
}));

// GET /p/*  -> proxied provider asset (tilejson, vector tiles, glyphs, sprites)
router.get('/p/*path', wrap(async (req, res) => {
  const rel = [].concat(req.params.path).join('/');
  const qs = new URLSearchParams(req.query);
  qs.delete('key');
  const asset = await svc.fetchAsset(rel, qs.toString(), publicUrl(req));
  res.status(asset.status).set('Content-Type', asset.type);
  // Body was already decompressed by fetch(); forwarding the upstream Content-Encoding would corrupt it.
  if (asset.status === 200) res.set('Cache-Control', 'public, max-age=86400');
  res.send(asset.body);
}));

module.exports = router;

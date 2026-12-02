const config = require('../config/env');

class MapsError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
  }
}

function requireKey() {
  if (!config.MAPTILER_API_KEY) {
    throw new MapsError('Maps service is not configured (MAPTILER_API_KEY missing).', 503);
  }
}

async function upstream(url, init = {}) {
  let res;
  try {
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(config.UPSTREAM_TIMEOUT_MS) });
  } catch (err) {
    throw new MapsError(`Map provider unreachable: ${err.message}`, 502);
  }
  return res;
}

const isNum = (n) => typeof n === 'number' && Number.isFinite(n);

function toPlace(features, point) {
  const out = { lat: point.lat, lng: point.lng, address: '', city: '', state: '', pincode: '', label: '' };
  if (!features?.length) return out;
  out.label = features[0].place_name || features[0].text || '';
  out.address = (features[0].place_name || '').split(',').slice(0, 2).join(',').trim();

  const parts = [];
  for (const f of features) {
    parts.push({ id: String(f.place_type?.[0] || f.id || ''), text: f.text });
    for (const c of f.context || []) parts.push({ id: String(c.id || ''), text: c.text });
  }
  const find = (...prefixes) => parts.find((p) => prefixes.some((x) => p.id.startsWith(x)))?.text || '';
  out.city = find('municipality', 'place', 'locality', 'county');
  out.state = find('region');
  out.pincode = find('postal_code');
  return out;
}

async function searchPlaces(query, { limit = 5, proximity } = {}) {
  requireKey();
  const q = String(query || '').trim();
  if (!q) return [];
  const params = new URLSearchParams({ key: config.MAPTILER_API_KEY, limit: String(Math.min(Math.max(limit, 1), 10)) });
  if (proximity && isNum(proximity.lat) && isNum(proximity.lng)) {
    params.set('proximity', `${proximity.lng},${proximity.lat}`);
  }
  const res = await upstream(`${config.MAPTILER_BASE_URL}/${encodeURIComponent(q)}.json?${params}`);
  if (!res.ok) throw new MapsError('Place search failed.', res.status === 403 ? 502 : res.status);
  const data = await res.json();
  return (data.features || [])
    .filter((f) => Array.isArray(f.center))
    .map((f) => toPlace([f], { lng: f.center[0], lat: f.center[1] }));
}

async function reverseGeocode({ lat, lng }) {
  requireKey();
  const res = await upstream(`${config.MAPTILER_BASE_URL}/${lng},${lat}.json?key=${config.MAPTILER_API_KEY}`);
  if (!res.ok) throw new MapsError('Reverse geocoding failed.', res.status === 403 ? 502 : res.status);
  const data = await res.json();
  return toPlace(data.features || [], { lat, lng });
}

// ---- Map style / tile proxy (keeps the API key server-side) ----

const KEY_RE = /([?&])key=[^&"'\s]*(&?)/g;

/** Rewrite provider URLs inside a JSON/text payload to point at our proxy and drop any embedded keys. */
function rewriteProviderUrls(text, publicUrl = config.MAPS_PUBLIC_URL) {
  return text
    .split(`${config.MAPTILER_ORIGIN}/`)
    .join(`${publicUrl}/p/`)
    .replace(KEY_RE, (_m, sep, trail) => (trail ? sep : ''));
}

async function getStyle(style = config.MAP_STYLE, publicUrl) {
  requireKey();
  if (!/^[a-z0-9-]+$/i.test(style)) throw new MapsError('Invalid style name.', 400);
  const res = await upstream(`${config.MAPTILER_ORIGIN}/maps/${style}/style.json?key=${config.MAPTILER_API_KEY}`);
  if (!res.ok) throw new MapsError('Unable to load map style.', res.status === 404 ? 404 : 502);
  return JSON.parse(rewriteProviderUrls(await res.text(), publicUrl));
}

/** Fetch an upstream asset (tilejson, tile, glyph, sprite). `relPath` is relative to the provider origin. */
async function fetchAsset(relPath, rawQuery = '', publicUrl) {
  requireKey();
  const clean = relPath.replace(/^\/+/, '');
  if (clean.includes('..') || !/^(tiles|maps|fonts|sprites|data)\//.test(clean)) {
    throw new MapsError('Resource not allowed.', 403);
  }
  const params = new URLSearchParams(rawQuery);
  params.set('key', config.MAPTILER_API_KEY);
  const res = await upstream(`${config.MAPTILER_ORIGIN}/${clean}?${params}`);
  const type = res.headers.get('content-type') || 'application/octet-stream';
  if (/json|text/.test(type)) {
    const body = res.ok ? rewriteProviderUrls(await res.text(), publicUrl) : await res.text();
    return { status: res.status, type, body: Buffer.from(body) };
  }
  return {
    status: res.status,
    type,
    body: Buffer.from(await res.arrayBuffer()),
  };
}

function haversineKm(a, b) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)) * 100) / 100;
}

module.exports = { MapsError, haversineKm, searchPlaces, reverseGeocode, getStyle, fetchAsset, toPlace };

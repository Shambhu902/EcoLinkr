const config = require('./env');

/**
 * CORS policy for the public API gateway (the only service browsers talk to).
 *
 * CORS_ORIGIN is a comma-separated allowlist, e.g.
 *   CORS_ORIGIN=https://app.ecolinkr.in,https://admin.ecolinkr.in,https://*.preview.ecolinkr.in
 * - Entries are exact origins (scheme + host + optional port, no trailing slash) or `https://*.domain` wildcards.
 * - `*` is only honoured outside production (and then credentials are disabled, as browsers require).
 * - In development with CORS_ORIGIN unset, any http://localhost / http://127.0.0.1 port is allowed.
 */
const isProd = config.NODE_ENV === 'production';

const normalise = (o) => o.trim().replace(/\/+$/, '').toLowerCase();
const entries = (config.CORS_ORIGIN || '').split(',').map(normalise).filter(Boolean);
const allowAll = entries.includes('*');

const escapeRe = (s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
const exact = new Set(entries.filter((e) => e !== '*' && !e.includes('*')));
const wildcards = entries
  .filter((e) => e !== '*' && e.includes('*'))
  .map((e) => new RegExp(`^${e.split('*').map(escapeRe).join('[a-z0-9-]+(?:\\.[a-z0-9-]+)*')}$`));
const devLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

function validateOrigins() {
  if (isProd) {
    if (!entries.length) throw new Error('CORS_ORIGIN must be set in production (comma-separated list of allowed origins).');
    if (allowAll) throw new Error("CORS_ORIGIN='*' is not allowed in production. List explicit origins instead.");
  }
  for (const e of entries) {
    if (e !== '*' && !/^https?:\/\//.test(e)) {
      throw new Error(`Invalid CORS_ORIGIN entry "${e}". Include the scheme, e.g. https://app.example.com`);
    }
  }
}
validateOrigins();

function isAllowed(origin) {
  const o = normalise(origin);
  if (allowAll && !isProd) return true;
  if (exact.has(o)) return true;
  if (wildcards.some((re) => re.test(o))) return true;
  if (!isProd && !entries.length && devLocal.test(o)) return true;
  return false;
}

const warned = new Set();

const corsOptions = {
  origin(origin, callback) {
    // No Origin header: same-origin, curl, server-to-server or health probes — not a CORS request.
    if (!origin) return callback(null, false);
    if (isAllowed(origin)) return callback(null, allowAll && !isProd ? '*' : origin);
    if (!warned.has(origin)) {
      warned.add(origin);
      console.warn(`[Gateway CORS] Blocked origin: ${origin}`);
    }
    // Deliberately no error: the browser just won't receive Allow-Origin and blocks the call.
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Request-Id'],
  exposedHeaders: ['X-Request-Id', 'RateLimit', 'RateLimit-Policy', 'Retry-After'],
  // Wildcard origins cannot be combined with credentials.
  credentials: !(allowAll && !isProd),
  maxAge: 600, // cache preflights for 10 minutes
  optionsSuccessStatus: 204,
};

module.exports = corsOptions;

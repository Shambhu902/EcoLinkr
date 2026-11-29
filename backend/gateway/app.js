const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const http = require('http');
const https = require('https');
const config = require('./config/env');
const corsOptions = require('./config/cors');
const requestIdMiddleware = require('./middleware/requestId');
const gatewayAuthMiddleware = require('./middleware/authMiddleware');
const rateLimiter = require('./middleware/rateLimiter');
const proxyRoutes = require('./routes/proxyRoutes');

const app = express();

// 1. CORS (allowlist driven by CORS_ORIGIN; see config/cors.js)
if (config.TRUST_PROXY) {
  app.set('trust proxy', /^\d+$/.test(config.TRUST_PROXY) ? Number(config.TRUST_PROXY) : config.TRUST_PROXY);
}
app.use(cors(corsOptions));
// Allowed preflights are answered (204) by cors() above. Any preflight that reaches this point came from a
// disallowed origin: reject it here instead of forwarding OPTIONS to an upstream service.
app.use((req, res, next) => {
  if (req.method === 'OPTIONS' && req.headers.origin && req.headers['access-control-request-method']) {
    return res.status(403).json({ success: false, message: 'Origin not allowed by CORS policy.' });
  }
  next();
});

// 2. Request Identification & Tracing
app.use(requestIdMiddleware);

// 3. Request Logging
app.use(morgan(':date[iso] :req[x-request-id] :method :url :status :res[content-length] - :response-time ms'));

// 4. Rate Limiting
app.use(rateLimiter);

// 5. Body Parsing for inspection / injection
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 6. JWT Extraction & Header Propagation
app.use(gatewayAuthMiddleware);

// 7. Aggregated Service Health Check
app.get('/health', async (_req, res) => {
  const checkService = (name, urlStr) => {
    return new Promise((resolve) => {
      try {
        const u = new URL(`${urlStr}/health`);
        const client = u.protocol === 'https:' ? https : http;
        // Render free-tier services can take a while to wake from sleep, so allow more than 2.5s.
        const req = client.get(
          u,
          { timeout: 10000 },
          (resp) => {
            let data = '';
            resp.on('data', (chunk) => {
              data += chunk;
            });
            resp.on('end', () => {
              try {
                resolve({ status: 'healthy', ...JSON.parse(data) });
              } catch (e) {
                resolve({ status: 'healthy', raw: data });
              }
            });
          }
        );
        req.on('error', (err) => resolve({ status: 'unreachable', error: err.message }));
        req.on('timeout', () => {
          req.destroy();
          resolve({ status: 'timeout' });
        });
      } catch (err) {
        resolve({ status: 'unreachable', error: err.message });
      }
    });
  };

  const [authHealth, catalogHealth, marketHealth, aiHealth, mapsHealth] = await Promise.all([
    checkService('auth', config.AUTH_SERVICE_URL),
    checkService('catalog', config.CATALOG_SERVICE_URL),
    checkService('marketplace', config.MARKETPLACE_SERVICE_URL),
    checkService('ai', config.AI_SERVICE_URL),
    checkService('maps', config.MAPS_SERVICE_URL),
  ]);

  res.json({
    service: 'gateway',
    status: 'running',
    port: config.PORT,
    timestamp: new Date().toISOString(),
    services: {
      auth: authHealth,
      catalog: catalogHealth,
      marketplace: marketHealth,
      ai: aiHealth,
      maps: mapsHealth,
    },
  });
});

// 8. Mount Service Proxy Routes
app.use('/api', proxyRoutes);

app.get('/health', (_req, res) => {
  res.json({
    service: 'gateway',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});

// 9. Centralized Error Handler
app.use((err, _req, res, _next) => {
  console.error('[API Gateway Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error in API Gateway',
  });
});

module.exports = app;

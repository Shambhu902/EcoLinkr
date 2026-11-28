const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const http = require('http');
const config = require('./config/env');
const requestIdMiddleware = require('./middleware/requestId');
const gatewayAuthMiddleware = require('./middleware/authMiddleware');
const rateLimiter = require('./middleware/rateLimiter');
const proxyRoutes = require('./routes/proxyRoutes');

const app = express();

// 1. CORS
app.use(
  cors({
    origin: config.CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-request-id',
    ],
    credentials: true,
  })
);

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
        const req = http.get(
          {
            hostname: u.hostname,
            port: u.port,
            path: u.pathname,
            timeout: 2500,
          },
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

// 9. Centralized Error Handler
app.use((err, _req, res, _next) => {
  console.error('[API Gateway Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error in API Gateway',
  });
});

module.exports = app;

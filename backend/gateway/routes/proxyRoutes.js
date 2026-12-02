const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const config = require('../config/env');

const router = express.Router();

function createServiceProxy(target, pathRewrite) {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite,
    on: {
      proxyReq: (proxyReq, req) => {
        // Tell upstream services the public host the client used (maps builds tile URLs from it)
        if (req.headers.host) proxyReq.setHeader('x-forwarded-host', req.headers.host);
        proxyReq.setHeader('x-forwarded-proto', String(req.headers['x-forwarded-proto'] || req.protocol).split(',')[0].trim());

        // Forward propagated context headers
        if (req.headers['x-request-id']) {
          proxyReq.setHeader('x-request-id', req.headers['x-request-id']);
        }
        if (req.headers['x-user-id']) {
          proxyReq.setHeader('x-user-id', req.headers['x-user-id']);
        }
        if (req.headers['x-user-role']) {
          proxyReq.setHeader('x-user-role', req.headers['x-user-role']);
        }
        if (req.headers['x-user-email']) {
          proxyReq.setHeader('x-user-email', req.headers['x-user-email']);
        }
        if (req.headers['x-user-name']) {
          proxyReq.setHeader('x-user-name', req.headers['x-user-name']);
        }

        // Restream body if it was consumed by express.json()/urlencoded (even when empty,
        // otherwise the upstream request would wait forever for a body that never arrives)
        if (req.body !== undefined) {
          const bodyData = JSON.stringify(req.body);
          proxyReq.setHeader('Content-Type', 'application/json');
          proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
          proxyReq.write(bodyData);
        }
      },
      error: (err, _req, res) => {
        console.error(`[Gateway Proxy Error] Target: ${target} -> ${err.message}`);
        if (!res.headersSent) {
          res.status(502).json({
            success: false,
            message: `Gateway Bad Gateway: Unable to reach upstream service at ${target}`,
            error: err.message,
          });
        }
      },
    },
  });
}

// 1. Auth Service Routes
router.use(
  '/auth',
  createServiceProxy(config.AUTH_SERVICE_URL, {
    '^/api/auth': '',
  })
);

// 2. Catalog Service Routes
router.use(
  '/catalog',
  createServiceProxy(config.CATALOG_SERVICE_URL, {
    '^/api/catalog': '',
  })
);

// 3. Marketplace Service Routes
router.use(
  '/marketplace',
  createServiceProxy(config.MARKETPLACE_SERVICE_URL, {
    '^/api/marketplace': '',
  })
);

// 4. AI Service Routes
router.use(
  '/ai',
  createServiceProxy(config.AI_SERVICE_URL, {
    '^/api/ai': '',
  })
);

// 5. Maps Service Routes (geocoding + map style/tile proxy)
router.use(
  '/maps',
  createServiceProxy(config.MAPS_SERVICE_URL, {
    '^/api/maps': '',
  })
);

module.exports = router;

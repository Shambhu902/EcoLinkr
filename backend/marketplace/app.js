const express = require('express');
const marketplaceRoutes = require('./routes/marketplaceRoutes');

const app = express();

// No CORS here: this service is internal and only reachable through the API gateway.
app.use(express.json({ limit: '10mb' }));
// Express 5 leaves req.body undefined when no body is sent; normalise so handlers can destructure safely
app.use((req, _res, next) => {
  if (req.body === undefined) req.body = {};
  next();
});
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.get('/health', (_req, res) => {
  res.json({
    service: 'marketplace',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});

app.use('/', marketplaceRoutes);

// Error handler
app.use((err, _req, res, _next) => {
  console.error('[Marketplace Service Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error in Marketplace Service',
  });
});

module.exports = app;

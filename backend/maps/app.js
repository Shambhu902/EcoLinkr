const express = require('express');
const config = require('./config/env');
const mapsRoutes = require('./routes/mapsRoutes');

const app = express();
// No CORS here: this service is internal and only reachable through the API gateway.

app.get('/health', (_req, res) => {
  res.json({
    service: 'maps',
    status: 'running',
    configured: Boolean(config.MAPTILER_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

app.use('/', mapsRoutes);

app.use((err, _req, res, _next) => {
  if (!err.status || err.status >= 500) console.error('[Maps Service Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error in Maps Service',
  });
});

module.exports = app;

const express = require('express');
const cors = require('cors');
const config = require('./config/env');
const mapsRoutes = require('./routes/mapsRoutes');

const app = express();
app.use(cors());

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

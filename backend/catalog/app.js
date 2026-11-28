const express = require('express');
const catalogRoutes = require('./routes/catalogRoutes');

const app = express();

// No CORS here: this service is internal and only reachable through the API gateway.
app.use(express.json());
// Express 5 leaves req.body undefined when no body is sent; normalise so handlers can destructure safely
app.use((req, _res, next) => {
  if (req.body === undefined) req.body = {};
  next();
});
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (_req, res) => {
  res.json({
    service: 'catalog',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use('/', catalogRoutes);

// Error handling middleware
app.use((err, _req, res, _next) => {
  console.error('[Catalog Service Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error in Catalog Service',
  });
});

module.exports = app;

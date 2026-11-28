const express = require('express');
const cors = require('cors');
const aiRoutes = require('./routes/aiRoutes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.get('/health', (_req, res) => {
  res.json({
    service: 'ai',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});

app.use('/', aiRoutes);

// Error handling middleware
app.use((err, _req, res, _next) => {
  console.error('[AI Service Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error in AI Service',
  });
});

module.exports = app;

const rateLimit = require('express-rate-limit');

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 2000,
  // Map tiles/glyphs/sprites are fetched in bursts; don't count them against the API quota
  skip: (req) => req.originalUrl.startsWith('/api/maps/p/'),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
  },
});

module.exports = globalLimiter;

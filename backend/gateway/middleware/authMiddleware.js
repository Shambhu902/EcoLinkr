const jwt = require('jsonwebtoken');
const config = require('../config/env');

function gatewayAuthMiddleware(req, _res, next) {
  // Strip any client-injected identity headers to prevent header spoofing / role escalation
  delete req.headers['x-user-id'];
  delete req.headers['x-user-role'];
  delete req.headers['x-user-email'];
  delete req.headers['x-user-name'];

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, config.JWT_SECRET);
      if (decoded && decoded.id) {
        req.headers['x-user-id'] = String(decoded.id);
        req.headers['x-user-role'] = decoded.role || 'COLLECTOR';
        req.headers['x-user-email'] = decoded.email || '';
        req.headers['x-user-name'] = decoded.name || '';
      }
    } catch (err) {
      // Invalid or expired token; downstream microservices will enforce 401 on protected endpoints
    }
  }
  next();
}

module.exports = gatewayAuthMiddleware;

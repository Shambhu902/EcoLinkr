const mongoose = require('mongoose');

/** Identity headers are injected by the API gateway after JWT verification. */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.headers['x-user-id']) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please sign in.' });
    }
    if (!roles.includes(req.headers['x-user-role'])) {
      return res.status(403).json({ success: false, message: `This action requires one of the following roles: ${roles.join(', ')}.` });
    }
    next();
  };
}

function validateObjectIdParam(req, res, next, value, name) {
  if (!mongoose.Types.ObjectId.isValid(value) || String(value).length !== 24) {
    return res.status(400).json({ success: false, message: `Invalid ${name}.` });
  }
  next();
}

/** A recycler may only manage its own price overrides; admins may manage any. */
function ownRecyclerOrAdmin(req, res, next) {
  const role = req.headers['x-user-role'];
  const uid = req.headers['x-user-id'];
  const target = req.body?.recyclerId;
  if (role === 'ADMIN') return next();
  if (target && String(target) !== uid) {
    return res.status(403).json({ success: false, message: 'You can only manage your own pricing overrides.' });
  }
  req.body.recyclerId = uid;
  next();
}

module.exports = { requireRole, validateObjectIdParam, ownRecyclerOrAdmin };

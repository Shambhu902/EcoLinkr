const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

/**
 * Identity is injected by the API gateway after it verifies the JWT
 * (x-user-* headers; any client-supplied copies are stripped there).
 */
function requireAuth(req, res, next) {
  if (!req.headers['x-user-id']) {
    return res.status(401).json({ success: false, message: 'Authentication required. Please sign in.' });
  }
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.headers['x-user-id']) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please sign in.' });
    }
    const role = req.headers['x-user-role'];
    if (!roles.includes(role)) {
      return res.status(403).json({ success: false, message: `This action requires one of the following roles: ${roles.join(', ')}.` });
    }
    next();
  };
}

/** Reject malformed ids with a 400 instead of letting mongoose throw a CastError (500). */
function validateObjectIdParam(req, res, next, value, name) {
  if (!mongoose.Types.ObjectId.isValid(value) || String(value).length !== 24) {
    return res.status(400).json({ success: false, message: `Invalid ${name}.` });
  }
  next();
}

/**
 * Loads the transaction for /transactions/:id/* and enforces that the caller is
 * the collector, the recycler, or an admin. `allowed` optionally narrows which
 * party roles may perform the action (e.g. only the recycler may complete).
 */
function transactionParty(allowed = ['COLLECTOR', 'RECYCLER']) {
  return async (req, res, next) => {
    try {
      const id = req.params.id || req.params.transactionId;
      const txn = await Transaction.findById(id).select('collectorId recyclerId');
      if (!txn) return res.status(404).json({ success: false, message: 'Transaction not found.' });

      const uid = req.headers['x-user-id'];
      const role = req.headers['x-user-role'];
      if (role === 'ADMIN') return next();

      const isCollector = txn.collectorId === uid;
      const isRecycler = txn.recyclerId === uid;
      if (!isCollector && !isRecycler) {
        return res.status(403).json({ success: false, message: 'You are not a party to this transaction.' });
      }
      if ((isCollector && !allowed.includes('COLLECTOR')) || (isRecycler && !allowed.includes('RECYCLER') && !isCollector)) {
        return res.status(403).json({ success: false, message: 'Your role is not permitted to perform this action on the transaction.' });
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

/** Non-admins can only ever list their own records, regardless of query params. */
function scopedQuery(req) {
  const q = { ...req.query };
  const role = req.headers['x-user-role'];
  const uid = req.headers['x-user-id'];
  if (role === 'ADMIN') return q;
  delete q.collectorId;
  delete q.recyclerId;
  if (role === 'RECYCLER') q.recyclerId = uid;
  else q.collectorId = uid;
  return q;
}

module.exports = { requireAuth, requireRole, validateObjectIdParam, transactionParty, scopedQuery };

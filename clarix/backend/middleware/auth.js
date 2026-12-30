// middleware/auth.js — Protect routes with JWT and require a verified college
const jwt  = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized. No token.' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token invalid or expired.' });
  }
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'User no longer exists.' });
  }
  // Accounts created before college verification (no college) must sign in again
  if (!req.user.college) {
    return res.status(401).json({ success: false, code: 'NOT_COLLEGE_ACCOUNT', message: 'Please sign in with your college Google account.' });
  }
  next();
};

// Same-college helper for route handlers
exports.sameCollege = (req, doc) => doc && String(doc.college) === String(req.user.college);

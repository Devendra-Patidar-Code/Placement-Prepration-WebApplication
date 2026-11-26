/**
 * MediCaps HireReady - Authentication Middleware
 */

const { verifyToken } = require('../config/jwt');
const { query } = require('../config/db');

async function requireAuth(req, res, next) {
  try {
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    } else if (req.query && req.query.token) {
      token = req.query.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token missing. Please sign in.'
      });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session. Please sign in again.'
      });
    }

    // Fetch user from DB to verify still active
    try {
      const users = await query('SELECT id, name, email, role, enrollment_no, branch FROM users WHERE id = ?', [decoded.id]);
      if (!users || users.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'User account not found.'
        });
      }
      req.user = users[0];
    } catch (dbErr) {
      // In case DB is temporarily offline, use decoded token payload
      req.user = decoded;
    }

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Authentication verification error.'
    });
  }
}

// Optional auth for public pages that personalize when signed in
async function optionalAuth(req, res, next) {
  try {
    let token = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (token) {
      const decoded = verifyToken(token);
      if (decoded) req.user = decoded;
    }
  } catch (e) {}
  next();
}

module.exports = {
  requireAuth,
  optionalAuth
};

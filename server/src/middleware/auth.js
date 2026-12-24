const User = require('../models/User');
const { verifyToken } = require('../utils/generateToken');

/**
 * Require a valid Bearer JWT and attach req.user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'Account no longer exists.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired session token.' });
  }
};

/**
 * Attach req.user if a valid token is present; otherwise proceed as Guest.
 */
const optionalAuth = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id).select('-password');
      if (user) req.user = user;
    }
  } catch (_err) {
    // Treat invalid optional token as Guest
  }
  next();
};

/**
 * RBAC middleware restricting access to listed roles.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Required role: ${roles.join(' or ')}.`,
        code: 'ROLE_FORBIDDEN',
      });
    }
    next();
  };
};

/**
 * Subscription guard verifying active ProMember or Admin privileges.
 */
const requireProOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required.' });
  }
  if (!req.user.hasProAccess()) {
    return res.status(403).json({
      message: 'This feature requires an active NicheLink Pro subscription.',
      code: 'PRO_REQUIRED',
    });
  }
  next();
};

module.exports = { protect, optionalAuth, authorize, requireProOrAdmin };

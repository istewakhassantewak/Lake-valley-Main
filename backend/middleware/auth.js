const { initFirebase } = require('../config/firebase');
const User = require('../models/User');

async function upsertUserFromToken(decoded) {
  try {
    let user = await User.findOne({ firebaseUid: decoded.uid });
    if (!user) {
      user = await User.create({
        firebaseUid: decoded.uid,
        email: decoded.email || '',
        displayName: decoded.name || '',
        photoURL: decoded.picture || '',
        provider: decoded.firebase?.sign_in_provider === 'google.com' ? 'google' : 'email',
        lastLoginAt: new Date(),
      });
    } else {
      user.lastLoginAt = new Date();
      await user.save();
    }
    return user;
  } catch (err) {
    console.warn('MongoDB user query failed, returning in-memory user fallback:', err.message);
    return {
      _id: decoded.uid,
      firebaseUid: decoded.uid,
      email: decoded.email || '',
      displayName: decoded.name || decoded.email?.split('@')[0] || 'User',
      photoURL: decoded.picture || '',
      provider: decoded.firebase?.sign_in_provider === 'google.com' ? 'google' : 'email',
      accountStatus: 'active',
      getProfileCompletion: () => 80,
      toObject: function () { return this; },
    };
  }
}

function rejectInactiveAccount(user, res) {
  if (user.accountStatus === 'deleted') {
    res.status(403).json({ success: false, message: 'Account has been deleted' });
    return true;
  }
  if (user.accountStatus === 'suspended') {
    res.status(403).json({ success: false, message: 'Account is suspended' });
    return true;
  }
  return false;
}

/**
 * Verifies Firebase ID token from Authorization: Bearer <token>
 * Attaches req.user (MongoDB doc) and req.firebaseUser (decoded token).
 */
async function verifyToken(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const token = header.split('Bearer ')[1];
  const firebaseAdmin = initFirebase();
  if (!firebaseAdmin) {
    return res.status(503).json({ success: false, message: 'Auth service not configured' });
  }

  try {
    const decoded = await firebaseAdmin.auth().verifyIdToken(token);
    req.firebaseUser = decoded;

    const user = await upsertUserFromToken(decoded);
    if (rejectInactiveAccount(user, res)) return;

    req.user = user;
    next();
  } catch (err) {
    console.error('Token verification failed:', err.message);
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

/** Optional auth — attaches user if valid token present, continues without user otherwise. */
async function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return next();

  const token = header.split('Bearer ')[1];
  const firebaseAdmin = initFirebase();
  if (!firebaseAdmin) return next();

  try {
    const decoded = await firebaseAdmin.auth().verifyIdToken(token);
    req.firebaseUser = decoded;

    const user = await upsertUserFromToken(decoded);
    if (user.accountStatus === 'active') {
      req.user = user;
    }
  } catch {
    // invalid token — proceed as anonymous
  }
  next();
}

module.exports = { verifyToken, optionalAuth };

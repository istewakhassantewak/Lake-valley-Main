const { initFirebase } = require('../config/firebase');
const User = require('../models/User');
const fallbackStore = require('../utils/fallbackStore');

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
    console.warn('MongoDB user query failed, checking fallback store:', err.message);
    const saved = fallbackStore.getUserByUid(decoded.uid);
    if (saved) {
      return {
        _id: saved._id || decoded.uid,
        firebaseUid: decoded.uid,
        email: saved.email || decoded.email || '',
        displayName: saved.displayName || decoded.name || decoded.email?.split('@')[0] || 'User',
        username: saved.username || '',
        photoURL: saved.photoURL !== undefined ? saved.photoURL : (decoded.picture || ''),
        phone: saved.phone || '',
        country: saved.country || '',
        address: saved.address || '',
        bio: saved.bio || '',
        dateOfBirth: saved.dateOfBirth || null,
        gender: saved.gender || '',
        socialLinks: saved.socialLinks || {},
        accountStatus: saved.accountStatus || 'active',
        getProfileCompletion: () => 80,
        toObject: function () { return this; },
      };
    }
    const newUser = {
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
    fallbackStore.saveUser(newUser);
    return newUser;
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
    console.warn('[DIAGNOSTIC:auth] Token verification failed: Missing or malformed Authorization header');
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const token = header.split('Bearer ')[1];
  const firebaseAdmin = initFirebase();
  if (!firebaseAdmin) {
    console.error('[DIAGNOSTIC:auth] Token verification failed: Firebase Admin SDK not initialized');
    return res.status(503).json({ success: false, message: 'Auth service not configured' });
  }

  try {
    const decoded = await firebaseAdmin.auth().verifyIdToken(token);
    req.firebaseUser = decoded;

    console.log('[DIAGNOSTIC:auth] Firebase token verified successfully:', JSON.stringify({
      uid: decoded.uid,
      email: decoded.email,
      email_verified: decoded.email_verified,
      iss: decoded.iss,
      aud: decoded.aud,
      auth_time: decoded.auth_time,
    }));

    const user = await upsertUserFromToken(decoded);
    if (rejectInactiveAccount(user, res)) return;

    req.user = user;
    next();
  } catch (err) {
    console.error('[DIAGNOSTIC:auth] Token verification failed:', {
      message: err.message,
      code: err.code,
      stack: err.stack,
    });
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

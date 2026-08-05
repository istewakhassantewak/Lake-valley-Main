const User = require('../models/User');
const { sanitizeString, isValidPhone, pickFields } = require('../utils/validate');
const { success, error } = require('../utils/apiResponse');

const PROFILE_FIELDS = [
  'displayName',
  'username',
  'photoURL',
  'bannerURL',
  'phone',
  'dateOfBirth',
  'gender',
  'country',
  'address',
  'bio',
  'socialLinks',
];

function formatUserResponse(user) {
  if (!user) return {};
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  let completion = 0;
  try {
    if (typeof user.getProfileCompletion === 'function') {
      completion = user.getProfileCompletion();
    } else {
      const fields = [
        obj.displayName,
        obj.username,
        obj.photoURL,
        obj.phone,
        obj.dateOfBirth,
        obj.gender,
        obj.country,
        obj.address,
        obj.bio,
      ];
      const filled = fields.filter((f) => f && String(f).trim()).length;
      completion = Math.round((filled / fields.length) * 100);
    }
  } catch {
    completion = 60;
  }
  return {
    ...obj,
    profileCompletion: completion,
    memberSince: obj.createdAt || new Date(),
  };
}

/** Sync / upsert user after Firebase sign-in (called with verified token). */
exports.syncUser = async (req, res) => {
  try {
    const { displayName, phone, photoURL } = req.body;
    const updates = { lastLoginAt: new Date() };
    if (displayName) updates.displayName = sanitizeString(displayName, 100);
    if (phone) updates.phone = sanitizeString(phone, 30);
    if (photoURL !== undefined) updates.photoURL = sanitizeString(photoURL, 2000000);

    let user = null;
    try {
      user = await User.findOneAndUpdate(
        { firebaseUid: req.firebaseUser.uid },
        { $set: updates },
        { new: true, upsert: true }
      );
    } catch {
      // MongoDB not available or query failed
    }

    if (!user) {
      user = {
        _id: req.firebaseUser.uid,
        firebaseUid: req.firebaseUser.uid,
        email: req.firebaseUser.email || '',
        displayName: req.firebaseUser.name || displayName || 'User',
        photoURL: photoURL || req.firebaseUser.picture || '',
        provider: req.firebaseUser.firebase?.sign_in_provider === 'google.com' ? 'google' : 'email',
        accountStatus: 'active',
        getProfileCompletion: () => 80,
        toObject: function () { return this; },
      };
    }

    return success(res, { message: 'User synced', user: formatUserResponse(user) });
  } catch (err) {
    return error(res, 'Failed to sync user', 500, err.message);
  }
};

exports.getProfile = async (req, res) => {
  return success(res, { user: formatUserResponse(req.user) });
};

exports.updateProfile = async (req, res) => {
  try {
    const raw = pickFields(req.body, PROFILE_FIELDS);
    const updates = {};
    const unsets = {};

    if (raw.displayName !== undefined) updates.displayName = sanitizeString(raw.displayName, 100);
    if (raw.username !== undefined) {
      const username = sanitizeString(raw.username, 30).toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (username) {
        if (username.length < 3) {
          return error(res, 'Username must be at least 3 characters', 400);
        }
        updates.username = username;
      } else {
        unsets.username = 1;
      }
    }
    if (raw.photoURL !== undefined) updates.photoURL = sanitizeString(raw.photoURL, 2000000);
    if (raw.bannerURL !== undefined) updates.bannerURL = sanitizeString(raw.bannerURL, 2000000);
    if (raw.phone !== undefined) {
      const phone = sanitizeString(raw.phone, 30);
      if (phone && !isValidPhone(phone)) {
        return error(res, 'Invalid phone number format', 400);
      }
      updates.phone = phone;
    }
    if (raw.dateOfBirth !== undefined) {
      if (!raw.dateOfBirth) {
        updates.dateOfBirth = null;
      } else {
        const d = new Date(raw.dateOfBirth);
        updates.dateOfBirth = isNaN(d.getTime()) ? null : d;
      }
    }
    if (raw.gender !== undefined) {
      const allowed = ['male', 'female', 'other', 'prefer_not_to_say', ''];
      updates.gender = allowed.includes(raw.gender) ? raw.gender : '';
    }
    if (raw.country !== undefined) updates.country = sanitizeString(raw.country, 100);
    if (raw.address !== undefined) updates.address = sanitizeString(raw.address, 300);
    if (raw.bio !== undefined) updates.bio = sanitizeString(raw.bio, 500);
    if (raw.socialLinks !== undefined && typeof raw.socialLinks === 'object') {
      updates.socialLinks = {
        facebook: sanitizeString(raw.socialLinks?.facebook || '', 200),
        twitter: sanitizeString(raw.socialLinks?.twitter || '', 200),
        linkedin: sanitizeString(raw.socialLinks?.linkedin || '', 200),
        instagram: sanitizeString(raw.socialLinks?.instagram || '', 200),
      };
    }

    const mongoose = require('mongoose');
    let updatedUser = null;

    const mongoOp = {};
    if (Object.keys(updates).length > 0) mongoOp.$set = updates;
    if (Object.keys(unsets).length > 0) mongoOp.$unset = unsets;

    if (req.user && req.user._id && mongoose.Types.ObjectId.isValid(req.user._id)) {
      try {
        updatedUser = await User.findByIdAndUpdate(req.user._id, mongoOp, {
          new: true,
          runValidators: true,
        });
      } catch (dbErr) {
        console.warn('findByIdAndUpdate error:', dbErr.message);
        if (dbErr.code === 11000) {
          return error(res, 'Username already taken', 409);
        }
      }
    }

    if (!updatedUser && (req.user?.firebaseUid || req.firebaseUser?.uid)) {
      const uid = req.user?.firebaseUid || req.firebaseUser?.uid;
      try {
        updatedUser = await User.findOneAndUpdate(
          { firebaseUid: uid },
          mongoOp,
          { new: true, upsert: true }
        );
      } catch (dbErr) {
        console.warn('findOneAndUpdate error:', dbErr.message);
        if (dbErr.code === 11000) {
          return error(res, 'Username already taken', 409);
        }
      }
    }

    if (!updatedUser) {
      const baseUser = typeof req.user?.toObject === 'function' ? req.user.toObject() : { ...req.user };
      updatedUser = { ...baseUser, ...updates };
      if (unsets.username) delete updatedUser.username;
    }

    return success(res, { message: 'Profile updated', user: formatUserResponse(updatedUser) });
  } catch (err) {
    console.error('updateProfile error:', err);
    if (err.code === 11000) {
      return error(res, 'Username already taken', 409);
    }
    return error(res, 'Failed to update profile', 500, err.message);
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const fallbackStore = require('../utils/fallbackStore');
    const mongoose = require('mongoose');

    const userEmail = (req.user?.email || req.firebaseUser?.email || '').toLowerCase();
    const userFirebaseUid = req.user?.firebaseUid || req.firebaseUser?.uid || (typeof req.user?._id === 'string' ? req.user._id : '');
    const userMongoId = (req.user?._id && mongoose.Types.ObjectId.isValid(req.user._id)) ? req.user._id : null;

    const { status, search } = req.query;

    let dbBookings = [];
    try {
      const Booking = require('../models/Booking');
      const orConditions = [];

      if (userMongoId) orConditions.push({ userId: userMongoId });
      if (userFirebaseUid) orConditions.push({ userFirebaseUid: userFirebaseUid });
      if (userEmail) orConditions.push({ email: userEmail });

      if (orConditions.length > 0) {
        const filter = { $or: orConditions };

        if (status === 'upcoming') {
          filter.status = { $in: ['new', 'contacted', 'site_visit_scheduled'] };
        } else if (status === 'completed') {
          filter.status = 'closed';
        } else if (status === 'cancelled') {
          filter.status = 'cancelled';
        } else if (status && status !== 'all') {
          filter.status = status;
        }

        dbBookings = await Booking.find(filter).sort({ createdAt: -1 });
      }
    } catch (dbErr) {
      console.warn('MongoDB getMyBookings query failed, falling back:', dbErr.message);
    }

    const fbBookings = fallbackStore.getUserBookings({
      firebaseUid: userFirebaseUid,
      email: userEmail,
      mongoId: userMongoId ? userMongoId.toString() : '',
    });

    // Merge and deduplicate by bookingId or _id
    const seenIds = new Set();
    let combined = [];

    for (const b of [...dbBookings, ...fbBookings]) {
      const bObj = b.toObject ? b.toObject() : b;
      const key = bObj.bookingId || bObj._id?.toString() || bObj.id;
      if (key && !seenIds.has(key)) {
        seenIds.add(key);

        // Apply status filter for fallback records if needed
        let statusMatch = true;
        if (status === 'upcoming') {
          statusMatch = ['new', 'contacted', 'site_visit_scheduled'].includes(bObj.status);
        } else if (status === 'completed') {
          statusMatch = bObj.status === 'closed';
        } else if (status === 'cancelled') {
          statusMatch = bObj.status === 'cancelled';
        } else if (status && status !== 'all') {
          statusMatch = bObj.status === status;
        }

        if (statusMatch) {
          combined.push(bObj);
        }
      }
    }

    // Apply search filter
    if (search) {
      const q = search.toLowerCase();
      combined = combined.filter(
        (b) =>
          (b.project && b.project.toLowerCase().includes(q)) ||
          (b.bookingId && b.bookingId.toLowerCase().includes(q)) ||
          (b.plotSize && b.plotSize.toLowerCase().includes(q)) ||
          (b.message && b.message.toLowerCase().includes(q))
      );
    }

    return success(res, { bookings: combined });
  } catch (err) {
    console.error('getMyBookings error:', err);
    return error(res, 'Failed to fetch bookings', 500, err.message);
  }
};

exports.deleteAccount = async (req, res) => {
  try {
    if (req.user._id) {
      await User.findByIdAndUpdate(req.user._id, {
        accountStatus: 'deleted',
        displayName: 'Deleted User',
        bio: '',
        phone: '',
        address: '',
        photoURL: '',
        bannerURL: '',
      });
    } else {
      req.user.accountStatus = 'deleted';
    }
    return success(res, { message: 'Account marked for deletion' });
  } catch (err) {
    return error(res, 'Failed to delete account', 500, err.message);
  }
};

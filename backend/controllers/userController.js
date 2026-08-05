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
  const obj = user.toObject ? user.toObject() : user;
  return {
    ...obj,
    profileCompletion: user.getProfileCompletion ? user.getProfileCompletion() : 0,
    memberSince: obj.createdAt,
  };
}

/** Sync / upsert user after Firebase sign-in (called with verified token). */
exports.syncUser = async (req, res) => {
  try {
    const { displayName, phone, photoURL } = req.body;
    const updates = { lastLoginAt: new Date() };
    if (displayName) updates.displayName = sanitizeString(displayName, 100);
    if (phone) updates.phone = sanitizeString(phone, 20);
    if (photoURL) updates.photoURL = sanitizeString(photoURL, 500);

    const user = await User.findOneAndUpdate(
      { firebaseUid: req.firebaseUser.uid },
      { $set: updates },
      { new: true, upsert: false }
    );

    if (!user) {
      return error(res, 'User not found', 404);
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

    if (raw.displayName !== undefined) updates.displayName = sanitizeString(raw.displayName, 100);
    if (raw.username !== undefined) {
      const username = sanitizeString(raw.username, 30).toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (username && username.length < 3) {
        return error(res, 'Username must be at least 3 characters', 400);
      }
      updates.username = username;
    }
    if (raw.photoURL !== undefined) updates.photoURL = sanitizeString(raw.photoURL, 500);
    if (raw.bannerURL !== undefined) updates.bannerURL = sanitizeString(raw.bannerURL, 500);
    if (raw.phone !== undefined) {
      const phone = sanitizeString(raw.phone, 20);
      if (phone && !isValidPhone(phone)) {
        return error(res, 'Invalid phone number format', 400);
      }
      updates.phone = phone;
    }
    if (raw.dateOfBirth !== undefined) {
      updates.dateOfBirth = raw.dateOfBirth ? new Date(raw.dateOfBirth) : null;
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
        facebook: sanitizeString(raw.socialLinks.facebook || '', 200),
        twitter: sanitizeString(raw.socialLinks.twitter || '', 200),
        linkedin: sanitizeString(raw.socialLinks.linkedin || '', 200),
        instagram: sanitizeString(raw.socialLinks.instagram || '', 200),
      };
    }

    if (req.user._id) {
      const user = await User.findByIdAndUpdate(req.user._id, updates, {
        new: true,
        runValidators: true,
      });
      return success(res, { message: 'Profile updated', user: formatUserResponse(user) });
    } else {
      Object.assign(req.user, updates);
      return success(res, { message: 'Profile updated', user: formatUserResponse(req.user) });
    }
  } catch (err) {
    if (err.code === 11000) {
      return error(res, 'Username already taken', 409);
    }
    return error(res, 'Failed to update profile', 500, err.message);
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const fallbackStore = require('../utils/fallbackStore');
    const userIdStr = req.user._id ? req.user._id.toString() : req.user.firebaseUid;
    const { status, search } = req.query;

    let bookings = [];
    if (req.user._id) {
      try {
        const Booking = require('../models/Booking');
        const filter = { userId: req.user._id };
        if (status === 'upcoming') {
          filter.status = { $in: ['new', 'contacted', 'site_visit_scheduled'] };
        } else if (status === 'completed') {
          filter.status = 'closed';
        } else if (status === 'cancelled') {
          filter.status = 'cancelled';
        } else if (status && status !== 'all') {
          filter.status = status;
        }
        bookings = await Booking.find(filter).sort({ createdAt: -1 });
      } catch {
        bookings = fallbackStore.getUserBookings(userIdStr);
      }
    } else {
      bookings = fallbackStore.getUserBookings(userIdStr);
    }

    if (search) {
      const q = search.toLowerCase();
      bookings = bookings.filter(
        (b) =>
          (b.project && b.project.toLowerCase().includes(q)) ||
          (b.bookingId && b.bookingId.toLowerCase().includes(q)) ||
          (b.plotSize && b.plotSize.toLowerCase().includes(q))
      );
    }

    return success(res, { bookings });
  } catch (err) {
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

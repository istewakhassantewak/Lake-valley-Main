const Booking = require('../models/Booking');
const notify = require('../utils/notify');
const fallbackStore = require('../utils/fallbackStore');
const { sanitizeString, isValidEmail, isValidPhone } = require('../utils/validate');
const { success, error } = require('../utils/apiResponse');

exports.createBooking = async (req, res) => {
  try {
    const name = sanitizeString(req.body.name, 100);
    const phone = sanitizeString(req.body.phone, 20);
    const email = sanitizeString(req.body.email, 100).toLowerCase();
    const project = sanitizeString(req.body.project, 100);
    const plotSize = sanitizeString(req.body.plotSize || '', 50);
    const message = sanitizeString(req.body.message || '', 1000);

    if (!name || !phone || !email || !project) {
      return error(res, 'name, phone, email and project are required', 400);
    }
    if (!isValidEmail(email)) {
      return error(res, 'Invalid email address', 400);
    }
    if (!isValidPhone(phone)) {
      return error(res, 'Invalid phone number', 400);
    }

    const bookingData = { name, phone, email, project, plotSize, message };
    if (req.user) bookingData.userId = req.user._id;

    let booking;
    try {
      booking = await Booking.create(bookingData);
    } catch (dbError) {
      booking = fallbackStore.addBooking(bookingData);
      console.warn('MongoDB save failed, used fallback storage:', dbError.message);
    }

    notify(
      `New booking request: ${project}`,
      `Name: ${name}\nPhone: ${phone}\nEmail: ${email}\nProject: ${project}\nPlot size: ${plotSize || '—'}\nMessage: ${message || '—'}`
    );

    return success(res, { message: 'Booking received', booking }, 201);
  } catch (err) {
    return error(res, 'Failed to save booking', 500, err.message);
  }
};

exports.getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    return success(res, { bookings });
  } catch {
    return success(res, { bookings: fallbackStore.getBookings() });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return error(res, 'Booking not found', 404);
    }

    if (!req.user || !booking.userId || booking.userId.toString() !== req.user._id.toString()) {
      return error(res, 'Not authorized to cancel this booking', 403);
    }

    if (booking.status === 'cancelled') {
      return error(res, 'Booking is already cancelled', 400);
    }
    if (booking.status === 'closed') {
      return error(res, 'Completed bookings cannot be cancelled', 400);
    }

    booking.status = 'cancelled';
    await booking.save();

    return success(res, { message: 'Booking cancelled', booking });
  } catch (err) {
    return error(res, 'Failed to cancel booking', 500, err.message);
  }
};

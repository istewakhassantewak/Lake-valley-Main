const mongoose = require('mongoose');
const connectDB = require('../config/db');
const ContactMessage = require('../models/ContactMessage');
const notify = require('../utils/notify');
const fallbackStore = require('../utils/fallbackStore');
const { sanitizeString, isValidEmail } = require('../utils/validate');
const { success, error } = require('../utils/apiResponse');

function buildContactMessagePayload(req) {
  const name = sanitizeString(req.body.name, 100);
  const email = sanitizeString(req.body.email, 100).toLowerCase();
  const subject = sanitizeString(req.body.subject || 'General Inquiry', 200);
  const message = sanitizeString(req.body.message, 2000);
  const payload = { name, email, subject, message };

  if (req.user) {
    if (req.user._id && mongoose.Types.ObjectId.isValid(req.user._id)) {
      payload.userId = req.user._id;
    }
    if (req.user.email) payload.userEmail = req.user.email;
    if (req.user.displayName) payload.userName = req.user.displayName;
  }

  return payload;
}

exports.buildContactMessagePayload = buildContactMessagePayload;

exports.createMessage = async (req, res) => {
  try {
    const payload = buildContactMessagePayload(req);
    const { name, email, subject, message } = payload;

    if (!name || !email || !message) {
      return error(res, 'Name, email, and message are required', 400);
    }
    if (!isValidEmail(email)) {
      return error(res, 'Invalid email address', 400);
    }

    try {
      await connectDB();
    } catch (dbConnectErr) {
      console.warn('connectDB failed in createMessage:', dbConnectErr.message);
    }

    let contactMessage = null;

    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        contactMessage = await ContactMessage.create(payload);
      } catch (dbError) {
        console.warn('MongoDB save failed, used fallback storage:', dbError.message);
        contactMessage = fallbackStore.addContactMessage(payload);
      }
    } else {
      contactMessage = fallbackStore.addContactMessage(payload);
    }

    notify(`New contact message: ${subject}`, `Name: ${name}\nEmail: ${email}\n\n${message}`);

    return success(res, { message: 'Message received', contactMessage }, 201);
  } catch (err) {
    console.error('Create message error:', err);
    return error(res, 'Failed to save message', 500, err.message);
  }
};

exports.getMessages = async (req, res) => {
  try {
    await connectDB();
  } catch {
    // proceed
  }
  if (mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      const messages = await ContactMessage.find().sort({ createdAt: -1 });
      return success(res, { messages });
    } catch (err) {
      console.warn('MongoDB getMessages error:', err.message);
    }
  }
  return success(res, { messages: fallbackStore.getContactMessages() });
};

exports.getMyMessages = async (req, res) => {
  try {
    await connectDB();
  } catch {
    // proceed
  }
  if (mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      let query = {};
      if (req.user?._id && mongoose.Types.ObjectId.isValid(req.user._id)) {
        query = { userId: req.user._id };
      } else if (req.user?.email) {
        query = { email: req.user.email.toLowerCase() };
      }
      const messages = await ContactMessage.find(query).sort({ createdAt: -1 });
      return success(res, { messages });
    } catch (err) {
      console.warn('MongoDB getMyMessages error:', err.message);
    }
  }
  const identifier = req.user?._id ? req.user._id.toString() : (req.user?.email || '');
  return success(res, { messages: fallbackStore.getUserContactMessages(identifier) });
};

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
    payload.userId = req.user._id;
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

    let contactMessage;

    try {
      contactMessage = await ContactMessage.create(payload);
    } catch (dbError) {
      contactMessage = fallbackStore.addContactMessage(payload);
      console.warn('MongoDB save failed, used fallback storage:', dbError.message);
    }

    notify(`New contact message: ${subject}`, `Name: ${name}\nEmail: ${email}\n\n${message}`);

    return success(res, { message: 'Message received', contactMessage }, 201);
  } catch (err) {
    return error(res, 'Failed to save message', 500, err.message);
  }
};

exports.getMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    return success(res, { messages });
  } catch {
    return success(res, { messages: fallbackStore.getContactMessages() });
  }
};

exports.getMyMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return success(res, { messages });
  } catch {
    return success(res, { messages: fallbackStore.getUserContactMessages(req.user._id.toString()) });
  }
};

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const CONTACTS_FILE = path.join(__dirname, '..', 'data', 'contact-messages.json');
const BOOKINGS_FILE = path.join(__dirname, '..', 'data', 'bookings.json');

function ensureFile(filePath) {
  const dirPath = path.dirname(filePath);
  fs.mkdirSync(dirPath, { recursive: true });
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '[]', 'utf8');
  }
}

function readJson(filePath) {
  ensureFile(filePath);
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
}

function writeJson(filePath, data) {
  ensureFile(filePath);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function addContactMessage(message) {
  const messages = readJson(CONTACTS_FILE);
  const record = {
    _id: crypto.randomUUID(),
    ...message,
    status: 'new',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  messages.unshift(record);
  writeJson(CONTACTS_FILE, messages);
  return record;
}

function getContactMessages() {
  const messages = readJson(CONTACTS_FILE);
  return messages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function getUserContactMessages(userId) {
  return getContactMessages().filter((message) => message.userId === userId);
}

function addBooking(booking) {
  const bookings = readJson(BOOKINGS_FILE);
  const record = {
    _id: crypto.randomUUID(),
    ...booking,
    status: 'new',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  bookings.unshift(record);
  writeJson(BOOKINGS_FILE, bookings);
  return record;
}

function getBookings() {
  const bookings = readJson(BOOKINGS_FILE);
  return bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function getUserBookings(userId) {
  return getBookings().filter((booking) => booking.userId === userId);
}

module.exports = {
  addContactMessage,
  getContactMessages,
  getUserContactMessages,
  addBooking,
  getBookings,
  getUserBookings,
};

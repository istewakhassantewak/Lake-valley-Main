const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Use /tmp on serverless environments if primary directory is read-only
const isServerless = process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME;
const primaryDir = path.join(__dirname, '..', 'data');
const fallbackDir = '/tmp/lake-valley-data';

const activeDir = isServerless ? fallbackDir : primaryDir;

const CONTACTS_FILE = path.join(activeDir, 'contact-messages.json');
const BOOKINGS_FILE = path.join(activeDir, 'bookings.json');
const USERS_FILE = path.join(activeDir, 'users.json');

// In-memory memory store to ensure zero-failure fallback
const memoryStore = {
  contacts: [],
  bookings: [],
  users: [],
};

function tryEnsureFile(filePath) {
  try {
    const dirPath = path.dirname(filePath);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, '[]', 'utf8');
    }
    return true;
  } catch {
    return false;
  }
}

function readJson(filePath, storeKey) {
  try {
    if (tryEnsureFile(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Sync disk read with memory store
        const existingIds = new Set(memoryStore[storeKey].map((item) => item._id || item.id || item.firebaseUid));
        for (const item of parsed) {
          const id = item._id || item.id || item.firebaseUid;
          if (id && !existingIds.has(id)) {
            memoryStore[storeKey].push(item);
          }
        }
      }
    }
  } catch {
    // Disk read failed; use memoryStore
  }
  return memoryStore[storeKey];
}

function writeJson(filePath, data, storeKey) {
  memoryStore[storeKey] = [...data];
  try {
    if (tryEnsureFile(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    }
  } catch {
    // Read-only filesystem on serverless; memoryStore remains valid in memory
  }
}

function addContactMessage(message) {
  const messages = readJson(CONTACTS_FILE, 'contacts');
  const record = {
    _id: crypto.randomUUID(),
    ...message,
    status: 'new',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  messages.unshift(record);
  writeJson(CONTACTS_FILE, messages, 'contacts');
  return record;
}

function getContactMessages() {
  const messages = readJson(CONTACTS_FILE, 'contacts');
  return messages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function getUserContactMessages(userId) {
  return getContactMessages().filter((message) => message.userId === userId || message.userEmail === userId);
}

function addBooking(booking) {
  const bookings = readJson(BOOKINGS_FILE, 'bookings');
  const record = {
    _id: crypto.randomUUID(),
    ...booking,
    status: 'new',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  bookings.unshift(record);
  writeJson(BOOKINGS_FILE, bookings, 'bookings');
  return record;
}

function getBookings() {
  const bookings = readJson(BOOKINGS_FILE, 'bookings');
  return bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function getUserBookings(query) {
  const allBookings = getBookings();
  if (!query) return [];

  let uid = '';
  let email = '';
  let mongoId = '';

  if (typeof query === 'string') {
    uid = query;
    mongoId = query;
  } else if (typeof query === 'object') {
    uid = query.firebaseUid || '';
    email = (query.email || '').toLowerCase();
    mongoId = query.mongoId || '';
  }

  return allBookings.filter((b) => {
    if (uid && (b.userFirebaseUid === uid || b.userId === uid)) return true;
    if (mongoId && b.userId === mongoId) return true;
    if (email && b.email && b.email.toLowerCase() === email) return true;
    return false;
  });
}

function saveUser(userData) {
  if (!userData) return null;
  const users = readJson(USERS_FILE, 'users');
  const uid = userData.firebaseUid || userData._id || userData.id;
  if (!uid) return userData;

  const idx = users.findIndex((u) => u.firebaseUid === uid || u._id === uid || u.id === uid);
  const updated = {
    ...(idx >= 0 ? users[idx] : {}),
    ...userData,
    updatedAt: new Date().toISOString(),
  };

  if (idx >= 0) {
    users[idx] = updated;
  } else {
    users.unshift(updated);
  }

  writeJson(USERS_FILE, users, 'users');
  return updated;
}

function getUserByUid(uid) {
  if (!uid) return null;
  const users = readJson(USERS_FILE, 'users');
  return users.find((u) => u.firebaseUid === uid || u._id === uid || u.id === uid) || null;
}

module.exports = {
  addContactMessage,
  getContactMessages,
  getUserContactMessages,
  addBooking,
  getBookings,
  getUserBookings,
  saveUser,
  getUserByUid,
};

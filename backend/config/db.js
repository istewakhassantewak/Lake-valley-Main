const mongoose = require('mongoose');

let cachedPromise = null;

// Prevent unhandled error event crash on Mongoose connection
if (mongoose.connection) {
  mongoose.connection.on('error', (err) => {
    console.warn('Mongoose connection event error:', err.message);
  });
}

function getSanitizedUri() {
  let uri = process.env.MONGODB_URI || process.env.MONGO_URI || '';
  uri = uri.trim().replace(/^["']|["']$/g, '');
  return uri;
}

async function connectDB() {
  if (mongoose.connection && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = getSanitizedUri();
  if (!uri) {
    console.warn('[DB] MONGODB_URI / MONGO_URI is not set in Vercel environment variables. System operates in memory fallback mode.');
    return null;
  }

  if (uri.includes('<password>') || uri.includes('<username>') || uri.includes('<db_password>')) {
    console.warn('[DB] MONGODB_URI contains unreplaced placeholder (e.g. <password>). Please update MONGODB_URI in Vercel settings with your actual MongoDB Atlas password.');
    return null;
  }

  if (!cachedPromise) {
    mongoose.set('strictQuery', true);
    mongoose.set('bufferCommands', false);

    cachedPromise = mongoose
      .connect(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 30000,
      })
      .then((m) => {
        console.log('[DB] MongoDB connected successfully');
        return m;
      })
      .catch((err) => {
        cachedPromise = null;
        console.error('[DB] Connection error:', err.message);
        if (err.message && err.message.includes('Authentication failed')) {
          console.warn('[DB] Authentication Failed. Please verify database user/password in MONGODB_URI in Vercel Environment Variables.');
        }
        try {
          mongoose.disconnect();
        } catch {
          // ignore
        }
        return null;
      });
  }

  try {
    const conn = await cachedPromise;
    if (!conn || mongoose.connection.readyState !== 1) {
      cachedPromise = null;
    }
  } catch (err) {
    console.warn('[DB] connectDB promise rejected:', err.message);
    cachedPromise = null;
    try {
      mongoose.disconnect();
    } catch {
      // ignore
    }
  }

  return mongoose.connection;
}

function getDbStatus() {
  const uri = getSanitizedUri();
  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const state = mongoose.connection ? stateMap[mongoose.connection.readyState] || 'disconnected' : 'disconnected';
  
  if (!uri) {
    return {
      connected: false,
      state: 'missing_env',
      message: 'MONGODB_URI variable is not set on Vercel. Please add MONGODB_URI to Vercel Environment Variables.',
    };
  }
  if (uri.includes('<password>')) {
    return {
      connected: false,
      state: 'placeholder_password',
      message: 'MONGODB_URI contains <password> placeholder. Replace with your actual database password in Vercel Environment Variables.',
    };
  }

  return {
    connected: state === 'connected',
    state,
    message: state === 'connected' ? 'MongoDB is connected.' : 'MongoDB is not connected. Check MONGODB_URI credentials and MongoDB Atlas IP Network Access (allow 0.0.0.0/0 on Vercel).',
  };
}

module.exports = connectDB;
module.exports.getDbStatus = getDbStatus;

const mongoose = require('mongoose');

let cachedPromise = null;

// Prevent unhandled error event crash on Mongoose connection
if (mongoose.connection) {
  mongoose.connection.on('error', (err) => {
    console.warn('Mongoose connection event error:', err.message);
  });
}

async function connectDB() {
  if (mongoose.connection && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) {
    console.warn('MONGODB_URI / MONGO_URI is not set. Operating in fallback mode.');
    return null;
  }

  if (uri.includes('<password>') || uri.includes('<username>') || uri.includes('<db_password>')) {
    console.warn('MONGODB_URI contains unreplaced placeholder (<password>). Please update MONGODB_URI in Vercel settings with your actual MongoDB Atlas password.');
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
        console.log('MongoDB connected successfully');
        return m;
      })
      .catch((err) => {
        cachedPromise = null;
        console.error('MongoDB connection error:', err.message);
        if (err.message && err.message.includes('Authentication failed')) {
          console.warn('MongoDB Authentication Failed. Please verify your database username and password in MONGODB_URI on Vercel environment variables.');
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
    console.warn('connectDB promise caught error:', err.message);
    cachedPromise = null;
    try {
      mongoose.disconnect();
    } catch {
      // ignore
    }
  }

  return mongoose.connection;
}

module.exports = connectDB;

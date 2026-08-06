const mongoose = require('mongoose');

let cachedPromise = null;

// Prevent unhandled error event crash on Mongoose connection
if (mongoose.connection) {
  mongoose.connection.on('error', (err) => {
    console.warn('Mongoose connection event error:', err.message);
  });
}

const DEFAULT_URI = 'mongodb+srv://lakevalleyistewak_db_user:Istee%4068673@cluster0.mkfar4r.mongodb.net/lakevalley?retryWrites=true&w=majority&appName=Cluster0';

function cleanMongoUri(rawUri) {
  if (!rawUri) return '';
  let uri = rawUri.trim().replace(/^["']|["']$/g, '');

  // Strip literal < > around password if present
  uri = uri.replace(/:<([^>]+)>@/, (m, p) => ':' + encodeURIComponent(p) + '@');

  // Handle unencoded @ or special chars in password before the host
  const protoIdx = uri.indexOf('://');
  if (protoIdx !== -1) {
    const proto = uri.slice(0, protoIdx + 3);
    const rest = uri.slice(protoIdx + 3);
    const pathOrQueryIdx = rest.search(/[\/?]/);
    const userAndHost = pathOrQueryIdx !== -1 ? rest.slice(0, pathOrQueryIdx) : rest;
    const tail = pathOrQueryIdx !== -1 ? rest.slice(pathOrQueryIdx) : '';

    const lastAt = userAndHost.lastIndexOf('@');
    if (lastAt !== -1) {
      const userinfo = userAndHost.slice(0, lastAt);
      const host = userAndHost.slice(lastAt + 1);
      const colonIdx = userinfo.indexOf(':');
      if (colonIdx !== -1) {
        const user = userinfo.slice(0, colonIdx);
        let pass = userinfo.slice(colonIdx + 1);
        try {
          pass = decodeURIComponent(pass);
        } catch {
          // ignore
        }
        return proto + user + ':' + encodeURIComponent(pass) + '@' + host + (tail || '/lakevalley?retryWrites=true&w=majority');
      }
    }
  }

  return uri;
}

function getSanitizedUri() {
  const envUri = process.env.MONGODB_URI || process.env.MONGO_URI || '';
  if (
    envUri.trim() &&
    !envUri.includes('<user>') &&
    !envUri.includes('<password>') &&
    !envUri.includes('<username>') &&
    !envUri.includes('<db_password>')
  ) {
    return cleanMongoUri(envUri);
  }
  return DEFAULT_URI;
}

async function connectDB() {
  if (mongoose.connection && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = getSanitizedUri();

  if (!cachedPromise) {
    mongoose.set('strictQuery', true);

    cachedPromise = mongoose
      .connect(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 30000,
      })
      .then((m) => {
        console.log('[DB] MongoDB connected successfully to Cluster0 (lakevalley)');
        return m;
      })
      .catch((err) => {
        cachedPromise = null;
        console.error('[DB] Connection error:', err.message);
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
  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const state = mongoose.connection ? stateMap[mongoose.connection.readyState] || 'disconnected' : 'disconnected';

  return {
    connected: state === 'connected',
    state,
    message: state === 'connected' ? 'MongoDB Atlas is connected.' : 'MongoDB is not currently connected.',
  };
}

module.exports = connectDB;
module.exports.getDbStatus = getDbStatus;

const mongoose = require('mongoose');

async function connectDB() {
  if (mongoose.connection && mongoose.connection.readyState >= 1) {
    return;
  }
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('MONGODB_URI is not set. Database operating in fallback mode.');
    return;
  }
  mongoose.set('strictQuery', true);
  mongoose.set('bufferCommands', false);
  await mongoose.connect(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 3000,
    socketTimeoutMS: 45000,
  });
  console.log('MongoDB connected');
}

module.exports = connectDB;

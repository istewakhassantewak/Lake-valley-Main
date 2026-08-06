import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const connectDB = require('../backend/config/db');
const { initFirebase } = require('../backend/config/firebase');
const bookingRoutes = require('../backend/routes/bookingRoutes');
const contactRoutes = require('../backend/routes/contactRoutes');
const userRoutes = require('../backend/routes/userRoutes');
const errorHandler = require('../backend/middleware/errorHandler');

const app = express();
app.set('trust proxy', 1);

// --- Security & performance middleware ---
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
    xssFilter: true,
    noSniff: true,
    hidePoweredBy: true,
  })
);
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.options('*', cors());

// Rate limiters
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.method === 'OPTIONS',
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
});
app.use(['/api', '/'], apiLimiter);

// Middleware to ensure DB and Firebase connections are initiated
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.warn('DB connection warning:', err.message);
  }
  try {
    initFirebase();
  } catch (err) {
    console.warn('Firebase init warning:', err.message);
  }
  next();
});

// API Routes
app.all('/api/health', (req, res) => res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() }));
app.all('/health', (req, res) => res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() }));

app.use('/api/bookings', bookingRoutes);
app.use('/bookings', bookingRoutes);

app.use('/api/contact', contactRoutes);
app.use('/contact', contactRoutes);

app.use('/api/users', userRoutes);
app.use('/users', userRoutes);

// 404 handler for unmatched API paths
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: 'API route not found' });
});

app.use(errorHandler);

export default app;

const express = require('express');
const router = express.Router();
const { createBooking, getBookings, cancelBooking } = require('../controllers/bookingController');
const adminAuth = require('../middleware/adminAuth');
const { optionalAuth, verifyToken } = require('../middleware/auth');

router.post('/', optionalAuth, createBooking);
router.get('/', adminAuth, getBookings);
router.patch('/:id/cancel', verifyToken, cancelBooking);

module.exports = router;

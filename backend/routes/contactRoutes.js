const express = require('express');
const router = express.Router();
const { createMessage, getMessages, getMyMessages } = require('../controllers/contactController');
const adminAuth = require('../middleware/adminAuth');
const { optionalAuth, verifyToken } = require('../middleware/auth');

router.post('/', optionalAuth, createMessage);
router.put('/', optionalAuth, createMessage);
router.get('/me', verifyToken, getMyMessages);
router.get('/', adminAuth, getMessages);

module.exports = router;

const express = require('express');
const router = express.Router();
const { register, login, getProfile, updateProfile, toggleOnline } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// Auth routes
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/profile', authenticateToken, getProfile);
router.put('/auth/profile', authenticateToken, updateProfile);
router.put('/auth/toggle-online', authenticateToken, toggleOnline);

module.exports = router;

const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getMe } = require('../controllers/authController.cjs');
const { protect } = require('../middleware/authMiddleware.cjs');

// Public onboarding routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected session validation
router.get('/me', protect, getMe);

module.exports = router;

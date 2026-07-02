const express = require('express');
const router = express.Router();
const { getAnalyticsSummary } = require('../controllers/analyticsController.cjs');
const { protect } = require('../middleware/authMiddleware.cjs');

// Secure endpoint for dashboard spend metrics
router.get('/summary', protect, getAnalyticsSummary);

module.exports = router;

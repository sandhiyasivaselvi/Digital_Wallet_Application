const express = require('express');
const router = express.Router();
const { getNotifications, markAsRead } = require('../controllers/notificationController.cjs');
const { protect } = require('../middleware/authMiddleware.cjs');

// All notification feeds require validation
router.use(protect);

router.get('/', getNotifications);
router.put('/:id/read', markAsRead);

module.exports = router;

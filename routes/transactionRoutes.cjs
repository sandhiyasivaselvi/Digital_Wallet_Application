const express = require('express');
const router = express.Router();
const { getTransactions } = require('../controllers/transactionController.cjs');
const { protect } = require('../middleware/authMiddleware.cjs');

// Query historical transactions logs
router.get('/', protect, getTransactions);

module.exports = router;

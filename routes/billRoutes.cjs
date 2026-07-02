const express = require('express');
const router = express.Router();
const { payBill } = require('../controllers/billController.cjs');
const { protect } = require('../middleware/authMiddleware.cjs');

// Secure checkout endpoint for utility bills
router.post('/pay', protect, payBill);

module.exports = router;

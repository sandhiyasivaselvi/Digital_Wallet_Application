const express = require('express');
const router = express.Router();
const { getWallet, addMoney, sendMoney } = require('../controllers/walletController.cjs');
const { protect } = require('../middleware/authMiddleware.cjs');

// All wallet endpoints require valid authentication
router.use(protect);

router.get('/', getWallet);
router.post('/add-money', addMoney);
router.post('/send-money', sendMoney);

module.exports = router;

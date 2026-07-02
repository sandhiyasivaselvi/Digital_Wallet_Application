const mongoose = require('mongoose');
const Wallet = require('../models/Wallet.cjs');
const Bill = require('../models/Bill.cjs');
const Transaction = require('../models/Transaction.cjs');
const Notification = require('../models/Notification.cjs');

// @desc    Process a utility bill payment
// @route   POST /api/bills/pay
// @access  Private
const payBill = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { billType, amount } = req.body;
    const billAmt = Number(amount);

    if (!billType || isNaN(billAmt) || billAmt <= 0) {
      res.status(400);
      throw new Error('Please provide a valid bill type and amount');
    }

    const validBillTypes = ['Electricity', 'Water', 'Gas', 'Mobile Recharge', 'Internet'];
    if (!validBillTypes.includes(billType)) {
      res.status(400);
      throw new Error(`Invalid bill type. Choose from: ${validBillTypes.join(', ')}`);
    }

    // 1. Fetch user's wallet
    const wallet = await Wallet.findOne({ userId: req.user.id }).session(session);
    if (!wallet) {
      res.status(404);
      throw new Error('Wallet not found');
    }

    if (wallet.walletBalance < billAmt) {
      res.status(400);
      throw new Error('Insufficient wallet balance to pay this bill');
    }

    // 2. Deduct balance
    wallet.walletBalance -= billAmt;
    await wallet.save({ session });

    // 3. Create Bill document
    const bill = new Bill({
      userId: req.user.id,
      billType,
      amount: billAmt,
      paymentStatus: 'Success'
    });
    await bill.save({ session });

    // 4. Create Transaction Log (recipientId maps to merchant user or self)
    // For bill payment, recipientId is set to the user themselves or a mock utility merchant ID.
    const transaction = new Transaction({
      senderId: req.user.id,
      receiverId: req.user.id, // Self-payment target or mock utility vendor
      amount: billAmt,
      transactionType: 'Bill Payment',
      status: 'Success',
      billDetails: { billType }
    });
    await transaction.save({ session });

    // 5. Create Notification
    const notification = new Notification({
      userId: req.user.id,
      message: `Your ${billType} bill of ₹${billAmt.toLocaleString('en-IN')} has been paid successfully.`
    });
    await notification.save({ session });

    await session.commitTransaction();
    session.endSession();

    // Trigger instant socket.io updates
    if (req.io) {
      req.io.emit(`wallet-update-${req.user.id}`, { balance: wallet.walletBalance });
      req.io.emit(`new-notification-${req.user.id}`, { message: notification.message });
    }

    res.status(200).json({
      success: true,
      message: `${billType} bill paid successfully.`,
      transaction
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

module.exports = { payBill };

const mongoose = require('mongoose');
const Wallet = require('../models/Wallet.cjs');
const User = require('../models/User.cjs');
const Transaction = require('../models/Transaction.cjs');
const Notification = require('../models/Notification.cjs');

// @desc    Get current user's wallet
// @route   GET /api/wallet
// @access  Private
const getWallet = async (req, res, next) => {
  try {
    const wallet = await Wallet.findOne({ userId: req.user.id });
    if (!wallet) {
      res.status(404);
      throw new Error('Wallet not found');
    }
    res.status(200).json({ success: true, wallet });
  } catch (error) {
    next(error);
  }
};

// @desc    Add money to wallet (simulates gateway check)
// @route   POST /api/wallet/add-money
// @access  Private
const addMoney = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { amount } = req.body;
    const depositAmt = Number(amount);

    if (isNaN(depositAmt) || depositAmt <= 0) {
      res.status(400);
      throw new Error('Please provide a valid deposit amount greater than zero');
    }

    const wallet = await Wallet.findOne({ userId: req.user.id }).session(session);
    if (!wallet) {
      res.status(404);
      throw new Error('Wallet not found');
    }

    // Credit balance
    wallet.walletBalance += depositAmt;
    await wallet.save({ session });

    // Log credit transaction
    const transaction = new Transaction({
      senderId: req.user.id,
      receiverId: req.user.id,
      amount: depositAmt,
      transactionType: 'Refund', // Adding money logs as a credit/Refund type
      status: 'Success'
    });
    await transaction.save({ session });

    // Log notification
    const notification = new Notification({
      userId: req.user.id,
      message: `₹${depositAmt.toLocaleString('en-IN')} added successfully to your wallet.`
    });
    await notification.save({ session });

    await session.commitTransaction();
    session.endSession();

    // Trigger instant WebSocket notification sync if socket.io is set up on the request
    if (req.io) {
      req.io.emit(`wallet-update-${req.user.id}`, { balance: wallet.walletBalance });
      req.io.emit(`new-notification-${req.user.id}`, { message: notification.message });
    }

    res.status(250 || 200).json({
      success: true,
      wallet,
      message: 'Deposit processed successfully.'
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

// @desc    Transfer money to another user (P2P)
// @route   POST /api/wallet/send-money
// @access  Private
const sendMoney = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { recipientIdentifier, amount } = req.body;
    const transferAmt = Number(amount);

    if (isNaN(transferAmt) || transferAmt <= 0) {
      res.status(400);
      throw new Error('Please specify a transfer amount greater than zero');
    }

    // 1. Locate receiver user or wallet
    let receiverUser = await User.findOne({ phone: recipientIdentifier }).session(session);
    let receiverWallet;

    if (receiverUser) {
      receiverWallet = await Wallet.findOne({ userId: receiverUser._id }).session(session);
    } else {
      receiverWallet = await Wallet.findOne({ walletId: recipientIdentifier }).session(session);
      if (receiverWallet) {
        receiverUser = await User.findById(receiverWallet.userId).session(session);
      }
    }

    if (!receiverUser || !receiverWallet) {
      res.status(404);
      throw new Error('Recipient details could not be found. Check Wallet ID or Phone number.');
    }

    if (receiverUser._id.toString() === req.user.id.toString()) {
      res.status(400);
      throw new Error('Cannot transfer money to your own wallet');
    }

    // 2. Fetch sender wallet
    const senderWallet = await Wallet.findOne({ userId: req.user.id }).session(session);
    if (!senderWallet) {
      res.status(404);
      throw new Error('Sender wallet not found');
    }

    if (senderWallet.walletBalance < transferAmt) {
      res.status(400);
      throw new Error('Insufficient wallet balance to perform transfer');
    }

    // 3. Update balances
    senderWallet.walletBalance -= transferAmt;
    receiverWallet.walletBalance += transferAmt;

    await senderWallet.save({ session });
    await receiverWallet.save({ session });

    // 4. Create Transaction Log
    const transaction = new Transaction({
      senderId: req.user.id,
      receiverId: receiverUser._id,
      amount: transferAmt,
      transactionType: 'Money Sent',
      status: 'Success'
    });
    await transaction.save({ session });

    // 5. Create notifications
    const senderNotif = new Notification({
      userId: req.user.id,
      message: `You successfully sent ₹${transferAmt.toLocaleString('en-IN')} to ${receiverUser.name}.`
    });
    const receiverNotif = new Notification({
      userId: receiverUser._id,
      message: `You received ₹${transferAmt.toLocaleString('en-IN')} from ${req.user.name}.`
    });
    await senderNotif.save({ session });
    await receiverNotif.save({ session });

    // Commit changes
    await session.commitTransaction();
    session.endSession();

    // Trigger instant socket.io updates
    if (req.io) {
      req.io.emit(`wallet-update-${req.user.id}`, { balance: senderWallet.walletBalance });
      req.io.emit(`wallet-update-${receiverUser._id}`, { balance: receiverWallet.walletBalance });
      req.io.emit(`new-notification-${req.user.id}`, { message: senderNotif.message });
      req.io.emit(`new-notification-${receiverUser._id}`, { message: receiverNotif.message });
    }

    res.status(200).json({
      success: true,
      message: `Successfully transferred ₹${transferAmt} to ${receiverUser.name}.`
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

module.exports = { getWallet, addMoney, sendMoney };

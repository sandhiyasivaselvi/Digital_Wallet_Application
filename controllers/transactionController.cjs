const Transaction = require('../models/Transaction.cjs');

// @desc    Get user transaction history
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res, next) => {
  try {
    // Find transactions where logged-in user is sender or receiver
    const transactions = await Transaction.find({
      $or: [
        { senderId: req.user.id },
        { receiverId: req.user.id }
      ]
    })
      .sort({ createdAt: -1 })
      .populate('senderId', 'name email phone')
      .populate('receiverId', 'name email phone');

    // Format fields slightly for frontend mapping (e.g. senderName, receiverName)
    const formattedTransactions = transactions.map((tx) => {
      const isSender = tx.senderId._id.toString() === req.user.id.toString();
      
      // Determine transaction type display tag
      let typeLabel = tx.transactionType;
      
      return {
        _id: tx._id,
        amount: tx.amount,
        transactionType: typeLabel,
        status: tx.status,
        createdAt: tx.createdAt,
        billDetails: tx.billDetails,
        senderId: tx.senderId._id,
        senderName: tx.senderId.name,
        receiverId: tx.receiverId._id,
        receiverName: tx.receiverId.name,
        isSender
      };
    });

    res.status(200).json({
      success: true,
      count: formattedTransactions.length,
      transactions: formattedTransactions
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTransactions };

const Transaction = require('../models/Transaction.cjs');
const Wallet = require('../models/Wallet.cjs');

// @desc    Get spend analytics aggregates for dashboard charting
// @route   GET /api/analytics/summary
// @access  Private
const getAnalyticsSummary = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Fetch user transactions
    const transactions = await Transaction.find({
      $or: [
        { senderId: userId },
        { receiverId: userId }
      ]
    }).sort({ createdAt: 1 });

    const wallet = await Wallet.findOne({ userId });
    const currentBalance = wallet ? wallet.walletBalance : 0;

    // 1. Calculate Monthly Spending (Sent/Paid in last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const sentTxs = transactions.filter((tx) => {
      const isSender = tx.senderId.toString() === userId.toString();
      const isSuccess = tx.status === 'Success';
      const isExpense = tx.transactionType === 'Money Sent' || tx.transactionType === 'Bill Payment';
      const isRecent = new Date(tx.createdAt) >= thirtyDaysAgo;
      return isSender && isSuccess && isExpense && isRecent;
    });

    const monthlySpend = sentTxs.reduce((sum, tx) => sum + tx.amount, 0);

    // 2. Spending by category
    const categories = {};
    sentTxs.forEach((tx) => {
      let category = 'Transfers';
      if (tx.transactionType === 'Bill Payment' && tx.billDetails?.billType) {
        category = tx.billDetails.billType;
      }
      categories[category] = (categories[category] || 0) + tx.amount;
    });

    const categoryData = Object.keys(categories).map((name) => ({
      name,
      value: categories[name]
    }));

    // 3. Balance timeline trends
    let runningBalance = currentBalance;
    const trendData = [];
    const descTxs = [...transactions].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Calculate balance sequence backwards
    descTxs.slice(0, 10).forEach((tx) => {
      trendData.unshift({
        date: new Date(tx.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        balance: runningBalance,
        amount: tx.amount,
        type: tx.transactionType
      });

      // Revert transaction impact
      const isSender = tx.senderId.toString() === userId.toString();
      if (tx.transactionType === 'Refund') {
        runningBalance -= tx.amount;
      } else if (tx.transactionType === 'Money Sent' || tx.transactionType === 'Bill Payment') {
        runningBalance += tx.amount;
      } else if (tx.transactionType === 'Money Received') {
        runningBalance -= tx.amount;
      }
    });

    if (trendData.length === 0) {
      trendData.push({
        date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        balance: currentBalance
      });
    }

    res.status(200).json({
      success: true,
      monthlySpend,
      categoryData: categoryData.length ? categoryData : [{ name: 'Transfers', value: 0 }],
      trendData
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAnalyticsSummary };

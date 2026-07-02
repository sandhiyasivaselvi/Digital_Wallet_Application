const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    amount: {
      type: Number,
      required: [true, 'Please specify transaction amount'],
      min: [0.01, 'Transaction amount must be positive']
    },
    transactionType: {
      type: String,
      required: true,
      enum: ['Money Sent', 'Money Received', 'Recharge', 'Bill Payment', 'Refund']
    },
    status: {
      type: String,
      required: true,
      enum: ['Pending', 'Success', 'Failed'],
      default: 'Success'
    },
    billDetails: {
      billType: {
        type: String,
        enum: ['Electricity', 'Water', 'Gas', 'Mobile Recharge', 'Internet']
      }
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Transaction', transactionSchema);

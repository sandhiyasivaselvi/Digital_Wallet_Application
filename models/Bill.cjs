const mongoose = require('mongoose');

const billSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    billType: {
      type: String,
      required: true,
      enum: ['Electricity', 'Water', 'Gas', 'Mobile Recharge', 'Internet']
    },
    amount: {
      type: Number,
      required: [true, 'Please specify bill amount'],
      min: [0.01, 'Bill amount must be positive']
    },
    paymentStatus: {
      type: String,
      required: true,
      enum: ['Pending', 'Success', 'Failed'],
      default: 'Pending'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Bill', billSchema);

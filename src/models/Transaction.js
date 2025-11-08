const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  dateOfTransaction: { type: Date, required: true },
  transactionAmount: { type: Number, required: true },
  userId: { type: String, required: true },
  scratchCardId: { type: String, required: true }
}, { timestamps: true });

TransactionSchema.set('toJSON', {
  transform: function (doc, ret) {
    delete ret._id;
    delete ret.__v;
    delete ret.createdAt;
    delete ret.updatedAt;
  }
});

module.exports = mongoose.model('Transaction', TransactionSchema);

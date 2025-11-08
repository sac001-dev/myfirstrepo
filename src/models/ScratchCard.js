const mongoose = require('mongoose');

const ScratchCardSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  discountAmount: { type: Number, required: true },
  expiryDate: { type: Date, required: true },
  isScratched: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

ScratchCardSchema.set('toJSON', {
  transform: function (doc, ret) {
    delete ret._id;
    delete ret.__v;
    delete ret.createdAt;
    delete ret.updatedAt;
  }
});

module.exports = mongoose.model('ScratchCard', ScratchCardSchema);

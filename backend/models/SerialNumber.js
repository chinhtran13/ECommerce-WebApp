const mongoose = require('mongoose');

const serialNumberSchema = new mongoose.Schema({
  variantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProductVariant',
    required: true
  },
  serialNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  condition: {
    type: String,
    enum: ['New', 'Refurbished', 'Demo', 'LikeNew'],
    default: 'New'
  },
  status: {
    type: String,
    enum: ['in_stock', 'sold', 'reserved', 'returned', 'defective'],
    default: 'in_stock'
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    default: null
  },
  warrantyExpiry: {
    type: Date,
    default: null
  },
  importedAt: {
    type: Date,
    default: Date.now
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('SerialNumber', serialNumberSchema);

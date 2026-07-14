const mongoose = require('mongoose');

const productVariantSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  sku: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  compareAtPrice: {
    type: Number,
    min: 0,
    default: 0
  },
  // Map of attributes, e.g. { "Màu sắc": "Đen", "Dung lượng": "128GB" }
  attributes: {
    type: Map,
    of: String,
    required: true
  },
  stock: {
    type: Number,
    default: 0,
    min: 0
  },
  images: [{
    type: String
  }],
  barcode: {
    type: String,
    default: ''
  }
}, { 
  timestamps: true 
});

// Configure optimistic concurrency control version tracking
productVariantSchema.set('versionKey', '__v');

module.exports = mongoose.model('ProductVariant', productVariantSchema);

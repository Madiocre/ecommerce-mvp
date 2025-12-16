const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    minlength: [3, 'Product name must be at least 3 characters'],
    maxlength: [100, 'Product name cannot exceed 100 characters']
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price cannot be negative'],
    set: v => parseFloat(v.toFixed(2)) // Ensure 2 decimal places
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters'],
    default: ''
  },
  imageUrl: {
    type: String,
    default: 'https://via.placeholder.com/400x300?text=Product+Image',
    validate: {
      validator: function(v) {
        // Simple URL validation - for MVP
        return v === '' || v.startsWith('http');
      },
      message: 'Please provide a valid URL for the image'
    }
  },
  inStock: {
    type: Boolean,
    default: true
  },
  stockQuantity: {
    type: Number,
    default: 0,
    min: [0, 'Stock quantity cannot be negative']
  },
  category: {
    type: String,
    default: 'General',
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update updatedAt on save
ProductSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Ensure inStock is consistent with stockQuantity
  if (this.stockQuantity <= 0) {
    this.inStock = false;
  }
  
  next();
});

// Index for faster queries
ProductSchema.index({ name: 'text', description: 'text' });
ProductSchema.index({ category: 1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ inStock: 1 });

// Virtual for product availability status
ProductSchema.virtual('availability').get(function() {
  if (!this.inStock) return 'Out of Stock';
  if (this.stockQuantity < 10) return 'Low Stock';
  return 'In Stock';
});

// Ensure virtuals are included in JSON
ProductSchema.set('toJSON', { virtuals: true });
ProductSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', ProductSchema);
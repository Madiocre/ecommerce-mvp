const express = require('express');
const { 
  getAllProducts, 
  getProductById, 
  createProduct,
  updateProductStock 
} = require('../controllers/productController');

const router = express.Router();

// @route   GET /api/products
// @desc    Get all products
// @access  Public
router.get('/', getAllProducts);

// @route   GET /api/products/:id
// @desc    Get single product
// @access  Public
router.get('/:id', getProductById);

// @route   POST /api/products
// @desc    Create product (Admin - simplified for MVP)
// @access  Public (for MVP)
router.post('/', createProduct);

// @route   PUT /api/products/:id/stock
// @desc    Update product stock
// @access  Private (future: admin only)
router.put('/:id/stock', updateProductStock);

module.exports = router;
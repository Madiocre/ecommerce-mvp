const Product = require('../models/Product');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find();
    
    res.json({
      success: true,
      count: products.length,
      products: products.map(product => ({
        id: product._id,
        name: product.name,
        price: product.price,
        description: product.description,
        imageUrl: product.imageUrl,
        inStock: product.inStock,
        stockQuantity: product.stockQuantity,
        createdAt: product.createdAt
      }))
    });
  } catch (error) {
    console.error('Get all products error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error fetching products' 
    });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }
    
    res.json({
      success: true,
      product: {
        id: product._id,
        name: product.name,
        price: product.price,
        description: product.description,
        imageUrl: product.imageUrl,
        inStock: product.inStock,
        stockQuantity: product.stockQuantity,
        createdAt: product.createdAt
      }
    });
  } catch (error) {
    console.error('Get product by ID error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid product ID format'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Server error fetching product'
    });
  }
};

// @desc    Create product (Admin - simplified for MVP)
// @route   POST /api/products
// @access  Public (for MVP, add auth later)
exports.createProduct = async (req, res) => {
  try {
    const { name, price, description, imageUrl, inStock, stockQuantity } = req.body;
    
    // Validation
    if (!name || !price) {
      return res.status(400).json({
        success: false,
        error: 'Product name and price are required'
      });
    }
    
    const product = new Product({
      name,
      price: parseFloat(price),
      description: description || '',
      imageUrl: imageUrl || 'https://via.placeholder.com/400x300?text=Product+Image',
      inStock: inStock !== undefined ? inStock : true,
      stockQuantity: stockQuantity || 0
    });
    
    await product.save();
    
    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product: {
        id: product._id,
        name: product.name,
        price: product.price
      }
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create product'
    });
  }
};

// @desc    Update product stock (for order processing)
// @route   PUT /api/products/:id/stock
// @access  Private (for MVP, keep simple)
exports.updateProductStock = async (req, res) => {
  try {
    const { quantity } = req.body;
    
    if (!quantity || typeof quantity !== 'number') {
      return res.status(400).json({
        success: false,
        error: 'Valid quantity is required'
      });
    }
    
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }
    
    const newStock = product.stockQuantity - quantity;
    product.stockQuantity = Math.max(0, newStock);
    product.inStock = newStock > 0;
    
    await product.save();
    
    res.json({
      success: true,
      message: 'Stock updated',
      product: {
        id: product._id,
        name: product.name,
        stockQuantity: product.stockQuantity,
        inStock: product.inStock
      }
    });
  } catch (error) {
    console.error('Update stock error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update stock'
    });
  }
};
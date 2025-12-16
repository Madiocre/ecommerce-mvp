const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, totalAmount } = req.body;
    
    // Validation
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Order must contain at least one item'
      });
    }
    
    if (!totalAmount || totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Valid total amount is required'
      });
    }
    
    // Validate each item and get product details
    const orderItems = [];
    let calculatedTotal = 0;
    
    for (const item of items) {
      // Check required fields
      if (!item.productId || !item.quantity || item.quantity <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Each item must have a valid productId and quantity'
        });
      }
      
      // Find product
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          error: `Product with ID ${item.productId} not found`
        });
      }
      
      // Check stock
      if (!product.inStock || product.stockQuantity < item.quantity) {
        return res.status(400).json({
          success: false,
          error: `Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`
        });
      }
      
      // Calculate item total
      const itemTotal = product.price * item.quantity;
      calculatedTotal += itemTotal;
      
      // Add to order items
      orderItems.push({
        productId: product._id,
        quantity: item.quantity,
        priceAtTime: product.price,
        name: product.name // Store product name for reference
      });
    }
    
    // Verify total matches
    if (Math.abs(calculatedTotal - parseFloat(totalAmount)) > 0.01) {
      return res.status(400).json({
        success: false,
        error: `Total amount mismatch. Calculated: ${calculatedTotal.toFixed(2)}, Provided: ${totalAmount}`
      });
    }
    
    // Create order
    const order = new Order({
      userId: req.userId,
      items: orderItems,
      totalAmount: calculatedTotal,
      shippingAddress: shippingAddress || {},
      status: 'pending'
    });
    
    // Save order
    await order.save();
    
    // Update product stock (in real app, use transaction)
    for (const item of items) {
      const product = await Product.findById(item.productId);
      product.stockQuantity -= item.quantity;
      product.inStock = product.stockQuantity > 0;
      await product.save();
    }
    
    // Prepare response
    const responseOrder = await Order.findById(order._id)
      .populate('items.productId', 'name imageUrl');
    
    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order: {
        id: responseOrder._id,
        orderNumber: `ORD${responseOrder._id.toString().slice(-6).toUpperCase()}`,
        total: responseOrder.totalAmount,
        status: responseOrder.status,
        items: responseOrder.items.map(item => ({
          productId: item.productId._id,
          name: item.productId.name,
          image: item.productId.imageUrl,
          quantity: item.quantity,
          price: item.priceAtTime
        })),
        shippingAddress: responseOrder.shippingAddress,
        createdAt: responseOrder.createdAt
      }
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create order'
    });
  }
};

// @desc    Get user's orders
// @route   GET /api/orders
// @access  Private
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .populate('items.productId', 'name imageUrl');
    
    res.json({
      success: true,
      count: orders.length,
      orders: orders.map(order => ({
        id: order._id,
        orderNumber: `ORD${order._id.toString().slice(-6).toUpperCase()}`,
        total: order.totalAmount,
        status: order.status,
        itemCount: order.items.length,
        createdAt: order.createdAt,
        items: order.items.map(item => ({
          productId: item.productId?._id || item.productId,
          name: item.productId?.name || item.name,
          image: item.productId?.imageUrl,
          quantity: item.quantity,
          price: item.priceAtTime
        }))
      }))
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch orders'
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.productId', 'name imageUrl');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }
    
    // Check if user owns the order
    if (order.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this order'
      });
    }
    
    res.json({
      success: true,
      order: {
        id: order._id,
        orderNumber: `ORD${order._id.toString().slice(-6).toUpperCase()}`,
        total: order.totalAmount,
        status: order.status,
        shippingAddress: order.shippingAddress,
        createdAt: order.createdAt,
        items: order.items.map(item => ({
          productId: item.productId?._id || item.productId,
          name: item.productId?.name || item.name,
          image: item.productId?.imageUrl,
          quantity: item.quantity,
          price: item.priceAtTime,
          subtotal: item.quantity * item.priceAtTime
        }))
      }
    });
  } catch (error) {
    console.error('Get order by ID error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid order ID'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Server error fetching order'
    });
  }
};
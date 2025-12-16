const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Authentication middleware
const authMiddleware = (req, res, next) => {
  // Get token from header
  const authHeader = req.header('Authorization');
  
  // Check if token exists
  if (!authHeader) {
    return res.status(401).json({
      success: false,
      error: 'No authentication token, authorization denied'
    });
  }
  
  // Check if it's a Bearer token
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Invalid token format. Use: Bearer <token>'
    });
  }
  
  // Extract token
  const token = authHeader.replace('Bearer ', '');
  
  try {
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Add user ID to request object
    req.userId = decoded.userId;
    
    // Continue to next middleware/route
    next();
  } catch (error) {
    console.error('Token verification error:', error.message);
    
    let errorMessage = 'Token is not valid';
    let statusCode = 401;
    
    // Specific error messages
    if (error.name === 'TokenExpiredError') {
      errorMessage = 'Token has expired';
    } else if (error.name === 'JsonWebTokenError') {
      errorMessage = 'Invalid token';
    }
    
    return res.status(statusCode).json({
      success: false,
      error: errorMessage
    });
  }
};

// Optional: Admin middleware (for future use)
const adminMiddleware = (req, res, next) => {
  // In MVP, we might not need this, but here's the structure
  // For now, just pass through - we'll implement proper admin check later
  req.isAdmin = false; // Placeholder
  next();
};

module.exports = { authMiddleware, adminMiddleware };
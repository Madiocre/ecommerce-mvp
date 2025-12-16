const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    // Use Atlas URI if available, otherwise local fallback
    const mongoURI = process.env.MONGODB_ATLAS_URI || 
                     process.env.MONGODB_LOCAL_URI || 
                     'mongodb://localhost:27017/ecommerce';
    
    const conn = await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout after 5s
      socketTimeoutMS: 45000, // Close sockets after 45s inactivity
    });
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
    
    // Connection event listeners
    mongoose.connection.on('error', (err) => {
      console.error('❌ Mongoose connection error:', err.message);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  Mongoose disconnected');
    });
    
    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('🔌 MongoDB connection closed through app termination');
      process.exit(0);
    });
    
    return conn;
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    
    // Helpful error messages
    if (error.name === 'MongoServerSelectionError') {
      console.log('\n💡 TROUBLESHOOTING TIPS:');
      console.log('1. Check if MongoDB Atlas cluster is running');
      console.log('2. Verify your IP is whitelisted in Atlas Network Access');
      console.log('3. Check username/password in connection string');
      console.log('4. Ensure network connection is stable');
    }
    
    process.exit(1);
  }
};

module.exports = connectDB;
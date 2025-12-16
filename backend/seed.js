const mongoose = require('mongoose');
const Product = require('./models/Product');
const User = require('./models/User');
const Order = require('./models/Order');
const connectDB = require('./config/database');
const bcrypt = require('bcryptjs');

const seedDatabase = async () => {
  try {
    // Connect to database
    console.log('🔗 Connecting to database...');
    await connectDB();
    
    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await Product.deleteMany({});
    await User.deleteMany({});
    await Order.deleteMany({});
    
    // Create sample users
    console.log('👥 Creating sample users...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    
    const users = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: hashedPassword
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: hashedPassword
      }
    ];
    
    const createdUsers = await User.insertMany(users);
    console.log(`✅ Created ${createdUsers.length} users`);
    
    // Create sample products
    console.log('🛍️  Creating sample products...');
    const products = [
      {
        name: 'Wireless Bluetooth Headphones',
        price: 89.99,
        description: 'Noise-cancelling over-ear headphones with 30-hour battery life',
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop',
        inStock: true,
        stockQuantity: 50,
        category: 'Electronics'
      },
      {
        name: 'Smart Watch Series 5',
        price: 249.99,
        description: 'Fitness tracking with heart rate monitor, GPS, and waterproof design',
        imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop',
        inStock: true,
        stockQuantity: 30,
        category: 'Electronics'
      },
      {
        name: 'Mechanical Keyboard RGB',
        price: 129.99,
        description: 'Gaming mechanical keyboard with customizable RGB lighting and blue switches',
        imageUrl: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600&h=600&fit=crop',
        inStock: true,
        stockQuantity: 25,
        category: 'Electronics'
      },
      {
        name: '4K Ultra HD Monitor',
        price: 399.99,
        description: '27-inch 4K monitor with HDR support and 144Hz refresh rate',
        imageUrl: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=600&h=600&fit=crop',
        inStock: true,
        stockQuantity: 15,
        category: 'Electronics'
      },
      {
        name: 'Gaming Mouse Wireless',
        price: 69.99,
        description: 'High-precision wireless gaming mouse with 6 programmable buttons',
        imageUrl: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=600&h=600&fit=crop',
        inStock: true,
        stockQuantity: 40,
        category: 'Electronics'
      },
      {
        name: 'USB-C Laptop Dock',
        price: 89.99,
        description: '7-in-1 USB-C hub with 4K HDMI, Ethernet, USB 3.0, and SD card reader',
        imageUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&h=600&fit=crop',
        inStock: true,
        stockQuantity: 60,
        category: 'Accessories'
      },
      {
        name: 'Coffee Maker Programmable',
        price: 79.99,
        description: '12-cup programmable coffee maker with thermal carafe',
        imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&h=600&fit=crop',
        inStock: true,
        stockQuantity: 35,
        category: 'Home'
      },
      {
        name: 'Yoga Mat Premium',
        price: 39.99,
        description: 'Non-slip yoga mat with carrying strap, 6mm thick',
        imageUrl: 'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=600&h=600&fit=crop',
        inStock: false,
        stockQuantity: 0,
        category: 'Fitness'
      },
      {
        name: 'Backpack Waterproof',
        price: 59.99,
        description: '25L waterproof backpack with laptop compartment and USB charging port',
        imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop',
        inStock: true,
        stockQuantity: 20,
        category: 'Accessories'
      },
      {
        name: 'Desk Lamp LED',
        price: 34.99,
        description: 'Adjustable LED desk lamp with touch control and multiple brightness levels',
        imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&h=600&fit=crop',
        inStock: true,
        stockQuantity: 45,
        category: 'Home'
      }
    ];
    
    const createdProducts = await Product.insertMany(products);
    console.log(`✅ Created ${createdProducts.length} products`);
    
    // Create sample orders
    console.log('📦 Creating sample orders...');
    const orders = [
      {
        userId: createdUsers[0]._id,
        items: [
          {
            productId: createdProducts[0]._id,
            name: createdProducts[0].name,
            quantity: 1,
            priceAtTime: createdProducts[0].price,
            imageUrl: createdProducts[0].imageUrl
          },
          {
            productId: createdProducts[1]._id,
            name: createdProducts[1].name,
            quantity: 2,
            priceAtTime: createdProducts[1].price,
            imageUrl: createdProducts[1].imageUrl
          }
        ],
        totalAmount: (createdProducts[0].price * 1) + (createdProducts[1].price * 2),
        shippingAddress: {
          fullName: 'John Doe',
          street: '123 Main St',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'United States',
          phone: '+1 (555) 123-4567'
        },
        status: 'delivered'
      },
      {
        userId: createdUsers[1]._id,
        items: [
          {
            productId: createdProducts[2]._id,
            name: createdProducts[2].name,
            quantity: 1,
            priceAtTime: createdProducts[2].price,
            imageUrl: createdProducts[2].imageUrl
          }
        ],
        totalAmount: createdProducts[2].price,
        shippingAddress: {
          fullName: 'Jane Smith',
          street: '456 Oak Ave',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90001',
          country: 'United States',
          phone: '+1 (555) 987-6543'
        },
        status: 'processing'
      }
    ];
    
    const createdOrders = await Order.insertMany(orders);
    console.log(`✅ Created ${createdOrders.length} orders`);
    
    // Summary
    console.log('\n📊 SEEDING COMPLETE!');
    console.log('====================');
    console.log(`👥 Users: ${createdUsers.length}`);
    console.log(`🛍️  Products: ${createdProducts.length}`);
    console.log(`📦 Orders: ${createdOrders.length}`);
    console.log('\n🌐 Test URLs:');
    console.log(`   Products: http://localhost:3000/api/products`);
    console.log(`   Health: http://localhost:3000/api/health`);
    
    // Close connection
    await mongoose.connection.close();
    console.log('\n🔗 Database connection closed');
    
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
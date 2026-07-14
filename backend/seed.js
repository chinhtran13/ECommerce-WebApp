const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('./models/Category');
const Product = require('./models/Product');
const User = require('./models/User');

dotenv.config();

const categories = [
  { name: 'Điện thoại', description: 'Smartphone và điện thoại di động', status: 'active' },
  { name: 'Laptop', description: 'Máy tính xách tay', status: 'active' },
  { name: 'Tablet', description: 'Máy tính bảng', status: 'active' },
  { name: 'Đồng hồ thông minh', description: 'Smartwatch', status: 'active' },
  { name: 'Tai nghe', description: 'Headphone và Earphone', status: 'active' },
  { name: 'Phụ kiện', description: 'Các phụ kiện điện tử', status: 'active' }
];

const products = [
  {
    name: 'iPhone 15 Pro Max',
    description: 'Flagship smartphone của Apple với chip A17 Pro',
    price: 29990000,
    images: ['https://via.placeholder.com/400?text=iPhone+15'],
    brand: 'Apple',
    stock: 50,
    featured: true,
    rating: 4.8,
    numReviews: 120
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Điện thoại cao cấp với camera 200MP',
    price: 27990000,
    images: ['https://via.placeholder.com/400?text=Samsung+S24'],
    brand: 'Samsung',
    stock: 45,
    featured: true,
    rating: 4.7,
    numReviews: 95
  },
  {
    name: 'MacBook Pro 16" M3',
    description: 'Laptop chuyên nghiệp cho công việc và sáng tạo',
    price: 69990000,
    images: ['https://via.placeholder.com/400?text=MacBook+Pro'],
    brand: 'Apple',
    stock: 20,
    featured: true,
    rating: 4.9,
    numReviews: 45
  },
  {
    name: 'Dell XPS 13',
    description: 'Laptop mỏng nhẹ, màn hình cảm ứng siêu nét',
    price: 34990000,
    images: ['https://via.placeholder.com/400?text=Dell+XPS'],
    brand: 'Dell',
    stock: 30,
    featured: false,
    rating: 4.5,
    numReviews: 60
  },
  {
    name: 'iPad Pro 12.9"',
    description: 'Máy tính bảng mạnh mẽ với chip M2',
    price: 24990000,
    images: ['https://via.placeholder.com/400?text=iPad+Pro'],
    brand: 'Apple',
    stock: 35,
    featured: true,
    rating: 4.6,
    numReviews: 80
  },
  {
    name: 'Apple Watch Series 9',
    description: 'Đồng hồ thông minh với chức năng sức khỏe đầy đủ',
    price: 10990000,
    images: ['https://via.placeholder.com/400?text=Apple+Watch'],
    brand: 'Apple',
    stock: 60,
    featured: false,
    rating: 4.4,
    numReviews: 150
  },
  {
    name: 'AirPods Pro 2',
    description: 'Tai nghe không dây chống ồn',
    price: 6990000,
    images: ['https://via.placeholder.com/400?text=AirPods+Pro'],
    brand: 'Apple',
    stock: 100,
    featured: false,
    rating: 4.6,
    numReviews: 200
  },
  {
    name: 'Sony WH-1000XM5',
    description: 'Tai nghe over-ear chống ồn chủ động',
    price: 8990000,
    images: ['https://via.placeholder.com/400?text=Sony+WH1000'],
    brand: 'Sony',
    stock: 40,
    featured: false,
    rating: 4.7,
    numReviews: 120
  }
];

async function seed() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
    console.log('MongoDB Connected');

    // Clear existing data
    await Category.deleteMany();
    await Product.deleteMany();

    // Create categories
    const createdCategories = await Category.insertMany(categories);
    console.log('Categories seeded');

    // Get category IDs
    const phoneCategory = createdCategories.find(c => c.name === 'Điện thoại');
    const laptopCategory = createdCategories.find(c => c.name === 'Laptop');
    const tabletCategory = createdCategories.find(c => c.name === 'Tablet');
    const watchCategory = createdCategories.find(c => c.name === 'Đồng hồ thông minh');
    const headphoneCategory = createdCategories.find(c => c.name === 'Tai nghe');

    // Assign categories to products
    if (phoneCategory) {
      products[0].category = phoneCategory._id;
      products[1].category = phoneCategory._id;
    }
    if (laptopCategory) {
      products[2].category = laptopCategory._id;
      products[3].category = laptopCategory._id;
    }
    if (tabletCategory) {
      products[4].category = tabletCategory._id;
    }
    if (watchCategory) {
      products[5].category = watchCategory._id;
    }
    if (headphoneCategory) {
      products[6].category = headphoneCategory._id;
      products[7].category = headphoneCategory._id;
    }

    // Create products
    await Product.insertMany(products);
    console.log('Products seeded');

    // Create admin user (password: admin123)
    await User.deleteMany({ email: 'admin@example.com' });
    await User.create({
      email: 'admin@example.com',
      password: 'admin123',
      fullName: 'Admin User',
      role: 'admin'
    });
    console.log('Admin user created: admin@example.com / admin123');

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();

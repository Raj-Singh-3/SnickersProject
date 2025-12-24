const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Product = require('../models/Product');
const User = require('../models/User');

dotenv.config({ path: path.join(__dirname, '../.env') });

const sampleProducts = [
  {
    name: 'Air Jordan 1 Retro High OG "Bred"',
    brand: 'Jordan',
    model: 'AJ1',
    description: 'The iconic Air Jordan 1 in the classic Bred colorway. Deadstock condition, never worn. Includes original box and all accessories.',
    price: 25000,
    originalPrice: 28000,
    size: 9,
    condition: 'Deadstock',
    colorway: 'Bred',
    releaseDate: new Date('2020-01-01'),
    sku: '555088-061',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800',
    ],
    stock: 3,
    qcStatus: 'passed',
    isAuthentic: true,
    isActive: true
  },
  {
    name: 'Nike Dunk Low "Panda"',
    brand: 'Nike',
    model: 'Dunk Low',
    description: 'Classic Nike Dunk Low in the popular Panda colorway. Brand new with tags, perfect condition.',
    price: 12000,
    originalPrice: 15000,
    size: 10,
    condition: 'New',
    colorway: 'Panda',
    releaseDate: new Date('2022-01-15'),
    sku: 'DD1391-100',
    images: [
      'https://images.unsplash.com/photo-1605348532760-6753d2c43329?w=800',
      'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=800',
    ],
    stock: 5,
    qcStatus: 'passed',
    isAuthentic: true,
    isActive: true
  },
  {
    name: 'Adidas Yeezy Boost 350 V2 "Zebra"',
    brand: 'Adidas',
    model: 'Yeezy 350 V2',
    description: 'Authentic Yeezy Boost 350 V2 in Zebra colorway. Like new condition, worn only a few times.',
    price: 35000,
    originalPrice: 40000,
    size: 9.5,
    condition: 'Like New',
    colorway: 'Zebra',
    releaseDate: new Date('2021-06-01'),
    sku: 'CP9654',
    images: [
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800',
      'https://images.unsplash.com/photo-1605348532760-6753d2c43329?w=800',
    ],
    stock: 2,
    qcStatus: 'passed',
    isAuthentic: true,
    isActive: true
  },
  {
    name: 'Nike Air Force 1 Low "White"',
    brand: 'Nike',
    model: 'Air Force 1',
    description: 'Timeless Air Force 1 in classic white. Brand new, factory laced. Perfect for everyday wear.',
    price: 8000,
    originalPrice: 9000,
    size: 8,
    condition: 'New',
    colorway: 'White',
    releaseDate: new Date('2023-01-01'),
    sku: 'CW2288-111',
    images: [
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800',
      'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=800',
    ],
    stock: 10,
    qcStatus: 'passed',
    isAuthentic: true,
    isActive: true
  },
  {
    name: 'Jordan 4 Retro "Bred"',
    brand: 'Jordan',
    model: 'AJ4',
    description: 'Air Jordan 4 Retro in Bred colorway. Deadstock condition, includes original box and hang tag.',
    price: 28000,
    originalPrice: 32000,
    size: 10.5,
    condition: 'Deadstock',
    colorway: 'Bred',
    releaseDate: new Date('2019-05-04'),
    sku: '308497-060',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800',
    ],
    stock: 1,
    qcStatus: 'passed',
    isAuthentic: true,
    isActive: true
  },
  {
    name: 'New Balance 550 "White Grey"',
    brand: 'New Balance',
    model: '550',
    description: 'New Balance 550 in White Grey colorway. Brand new with tags, perfect for casual wear.',
    price: 11000,
    originalPrice: 13000,
    size: 9,
    condition: 'New',
    colorway: 'White Grey',
    releaseDate: new Date('2022-03-15'),
    sku: 'BB550WT1',
    images: [
      'https://images.unsplash.com/photo-1605348532760-6753d2c43329?w=800',
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800',
    ],
    stock: 4,
    qcStatus: 'passed',
    isAuthentic: true,
    isActive: true
  },
  {
    name: 'Nike SB Dunk Low "Panda"',
    brand: 'Nike',
    model: 'SB Dunk Low',
    description: 'Nike SB Dunk Low in Panda colorway. Skater edition with extra padding. Like new condition.',
    price: 15000,
    originalPrice: 18000,
    size: 8.5,
    condition: 'Like New',
    colorway: 'Panda',
    releaseDate: new Date('2022-08-20'),
    sku: 'BQ6817-110',
    images: [
      'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=800',
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800',
    ],
    stock: 3,
    qcStatus: 'passed',
    isAuthentic: true,
    isActive: true
  },
  {
    name: 'Adidas Ultraboost 22 "Core Black"',
    brand: 'Adidas',
    model: 'Ultraboost 22',
    description: 'Adidas Ultraboost 22 in Core Black. Perfect for running and daily wear. New condition.',
    price: 18000,
    originalPrice: 20000,
    size: 10,
    condition: 'New',
    colorway: 'Core Black',
    releaseDate: new Date('2022-01-10'),
    sku: 'GZ0127',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
      'https://images.unsplash.com/photo-1605348532760-6753d2c43329?w=800',
    ],
    stock: 6,
    qcStatus: 'passed',
    isAuthentic: true,
    isActive: true
  }
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/snickers_marketplace');
    console.log('MongoDB Connected');

    // Find or create a seller user
    let seller = await User.findOne({ email: 'seller@snickers.com' });
    if (!seller) {
      seller = await User.create({
        name: 'Demo Seller',
        email: 'seller@snickers.com',
        password: 'seller123',
        role: 'seller',
        sellerInfo: {
          businessName: 'Snickers Pro',
          verified: true
        }
      });
      console.log('Created seller user');
    }

    // Clear existing products (optional)
    // await Product.deleteMany({});

    // Add products
    for (const productData of sampleProducts) {
      const existingProduct = await Product.findOne({ 
        name: productData.name, 
        size: productData.size 
      });

      if (!existingProduct) {
        await Product.create({
          ...productData,
          seller: seller._id
        });
        console.log(`Created product: ${productData.name}`);
      } else {
        console.log(`Product already exists: ${productData.name}`);
      }
    }

    console.log('✅ Products seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding products:', error);
    process.exit(1);
  }
}

seedProducts();


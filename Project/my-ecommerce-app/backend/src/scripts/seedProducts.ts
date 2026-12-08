import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { Product } from '../models/Product';
import { env } from '../config/env';

const sampleProducts = [
  {
    name: 'Nimbus Wireless Headphones',
    description: 'Premium over-ear headphones with deep bass and all-day comfort.',
    priceInPaise: 499900,
    imageUrl: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=80',
    stock: 25,
    category: 'Electronics',
    isActive: true,
  },
  {
    name: 'Aster Smart Watch',
    description: 'Track fitness, notifications, and health insights in a sleek design.',
    priceInPaise: 349900,
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
    stock: 17,
    category: 'Wearables',
    isActive: true,
  },
  {
    name: 'Harbor Coffee Maker',
    description: 'A compact home coffee machine crafted for smooth morning brews.',
    priceInPaise: 249900,
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80',
    stock: 12,
    category: 'Home',
    isActive: true,
  },
  {
    name: 'Terra Ceramic Lamp',
    description: 'Warm ambient lighting with a contemporary ceramic finish.',
    priceInPaise: 179900,
    imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
    stock: 30,
    category: 'Home Decor',
    isActive: true,
  },
  {
    name: 'Metro Travel Backpack',
    description: 'Durable carry-all with organized compartments and water-resistant fabric.',
    priceInPaise: 219900,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
    stock: 40,
    category: 'Accessories',
    isActive: true,
  },
];

async function seedProducts() {
  try {
    await connectDB();
    await Product.deleteMany({});
    await Product.insertMany(sampleProducts);
    console.log('Seeded 5 sample products successfully');
  } catch (error) {
    console.error('Seeding failed:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seedProducts();

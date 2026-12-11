
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

async function seedAdmin() {
  try {
    const {
      ADMIN_NAME,
      ADMIN_EMAIL,
      ADMIN_PASSWORD,
      MONGODB_URI
    } = process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL ||
        !ADMIN_PASSWORD || !MONGODB_URI) {
      throw new Error('Missing required admin or database environment variables.');
    }

    if (ADMIN_PASSWORD.length < 12) {
      throw new Error('Admin password must be at least 12 characters.');
    }

    await mongoose.connect(MONGODB_URI);

    const email = ADMIN_EMAIL.toLowerCase().trim();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role !== 'admin') {
        existingUser.role = 'admin';
        await existingUser.save();
        console.log('Existing account promoted to administrator.');
      } else {
        console.log('Administrator account already exists.');
      }
    } else {
      const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

      await User.create({
        name: ADMIN_NAME,
        email,
        password: hashedPassword,
        role: 'admin'
      });

      console.log('Administrator account created successfully.');
    }
  } catch (error) {
    console.error('Administrator initialization failed:', error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

seedAdmin();

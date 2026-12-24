require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { seedDatabase } = require('./seedData');

const run = async () => {
  try {
    await connectDB();
    const reset = process.argv.includes('--reset');
    const result = await seedDatabase({ reset });
    console.log(result.message);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed xatoligi:', error);
    process.exit(1);
  }
};

run();

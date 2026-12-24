const mongoose = require('mongoose');

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/my_dream_homework';
  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB ulandi: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

module.exports = connectDB;

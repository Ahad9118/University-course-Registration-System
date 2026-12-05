const mongoose = require('mongoose');

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/university_registration';

const connectDB = async ({ retries = 5, delayMs = 2000 } = {}) => {
  const mongoUri = process.env.MONGODB_URI || DEFAULT_URI;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const conn = await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000
      });
      console.log(`MongoDB connected: ${conn.connection.host}:${conn.connection.port}/${conn.connection.name}`);
      return conn;
    } catch (error) {
      console.error(`MongoDB connection attempt ${attempt}/${retries} failed: ${error.message}`);
      if (attempt === retries) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
};

const getDBStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  const conn = mongoose.connection;
  return {
    connected: conn.readyState === 1,
    state: states[conn.readyState] || 'unknown',
    database: conn.name || 'university_registration',
    host: conn.host || '127.0.0.1',
    port: conn.port || 27017
  };
};

module.exports = { connectDB, getDBStatus, DEFAULT_URI };

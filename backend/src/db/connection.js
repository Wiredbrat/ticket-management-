import mongoose from 'mongoose';

import { env } from '../config/env.js';

mongoose.set('strictQuery', true);

export async function connectDB(uri = env.mongoUri) {
  if (!uri) {
    throw new Error('A MongoDB connection URI is required');
  }

  await mongoose.connect(uri, {
    maxPoolSize: 10,
    minPoolSize: 1,
    serverSelectionTimeoutMS: 10_000,
  });

  return mongoose.connection;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

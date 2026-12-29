import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase() {
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  // The unique indexes are what prevents double booking, so wait until they exist.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}

export function disconnectDatabase() {
  return mongoose.disconnect();
}

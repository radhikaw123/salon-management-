
import mongoose from 'mongoose';
import { env } from './env';

export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGO_URI);

    console.log('MongoDB connection established');
    console.log('Database name:', mongoose.connection.name);
    console.log('Database host:', mongoose.connection.host);
  } catch (error) {
    console.error('MongoDB connection failure:', error);
    process.exit(1);
  }
};

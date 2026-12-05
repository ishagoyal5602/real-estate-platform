import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

let memoryServerInstance = null;
let listenersAttached = false;

const attachConnectionListeners = () => {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('error', (err) => {
    console.error(`MongoDB runtime error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB connection disconnected.');
  });
};

/**
 * Connects to MongoDB using process.env.MONGO_URI.
 * Requires MONGO_URI to be configured in backend/.env or root .env.
 * In development, if a local MongoDB daemon on localhost/127.0.0.1 is not running,
 * optionally starts a local mongod via mongodb-memory-server and seeds sample data.
 */
const connectDB = async ({ allowInMemoryFallback = true } = {}) => {
  const mongoUri = process.env.MONGO_URI?.trim();
  if (!mongoUri) {
    throw new Error(
      'MONGO_URI environment variable is missing. Configure it in backend/.env (see backend/.env.example).'
    );
  }

  attachConnectionListeners();

  const isLocalUri = mongoUri.includes('127.0.0.1') || mongoUri.includes('localhost');
  const isDev = process.env.NODE_ENV !== 'production';

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    if (allowInMemoryFallback && isDev && isLocalUri) {
      try {
        console.warn(
          `[Dev Notice] Local MongoDB is not running at ${mongoUri} (${error.message}).`
        );
        console.warn('[Dev Notice] Starting local mongod via mongodb-memory-server...');
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        memoryServerInstance = await MongoMemoryServer.create();
        const memUri = memoryServerInstance.getUri();
        const conn = await mongoose.connect(memUri);
        console.log(`MongoDB (dev mongod) connected: ${memUri}`);

        const { seedSampleData } = await import('../../database/seedRunner.js');
        await seedSampleData({ reset: false });
        return conn;
      } catch (fallbackErr) {
        console.error('Dev mongod fallback failed:', fallbackErr.message);
      }
    }

    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

export const closeDB = async () => {
  await mongoose.disconnect();
  if (memoryServerInstance) {
    await memoryServerInstance.stop();
    memoryServerInstance = null;
  }
};

export default connectDB;

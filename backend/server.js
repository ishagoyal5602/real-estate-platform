import crypto from 'node:crypto';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import app from './app.js';
import connectDB, { closeDB } from './config/db.js';
import { initMemoryStore } from './utils/memoryStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PORT = process.env.PORT || 5000;

const ensureJwtSecret = () => {
  if (!process.env.JWT_SECRET?.trim()) {
    process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
    console.warn('[Notice] JWT_SECRET not set — using ephemeral runtime secret.');
  }
};

let httpServer = null;

const startServer = async () => {
  try {
    ensureJwtSecret();
    const mongoUri = process.env.MONGO_URI?.trim();

    if (mongoUri) {
      try {
        await connectDB();
      } catch (dbErr) {
        if (process.env.ALLOW_MEMORY_FALLBACK === 'false') {
          throw dbErr;
        }
        console.warn(
          `[Notice] MongoDB connection failed (${dbErr.message}). Falling back to seeded in-memory data store.`
        );
        await initMemoryStore();
      }
    } else {
      console.warn('[Notice] MONGO_URI not configured — starting with seeded in-memory data store.');
      await initMemoryStore();
    }

    httpServer = app.listen(PORT, () => {
      console.log(`RealtyIndosys API server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`\nReceived ${signal}. Closing HTTP server and MongoDB connection...`);
  if (httpServer) {
    await new Promise((resolve) => httpServer.close(resolve));
  }
  await closeDB();
  process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();

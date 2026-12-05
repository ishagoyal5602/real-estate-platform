import connectDB from '../backend/config/db.js';
import { seedSampleData } from './seedRunner.js';

const seedDatabase = async () => {
  const shouldReset = process.argv.includes('--reset');
  let conn = null;

  try {
    conn = await connectDB({ allowInMemoryFallback: false });
    await seedSampleData({ reset: shouldReset });
    console.log('Database seeding completed successfully.');
  } catch (error) {
    console.error('Database seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    if (conn) {
      await conn.connection.close();
    }
  }
};

seedDatabase();

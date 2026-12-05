import User from '../backend/models/User.js';
import Property from '../backend/models/Property.js';
import Booking from '../backend/models/Booking.js';
import { sampleProperties } from './sampleProperties.js';

export const seedSampleData = async ({ reset = false } = {}) => {
  if (reset) {
    await Promise.all([
      Booking.deleteMany({}),
      Property.deleteMany({}),
      User.deleteMany({}),
    ]);
    console.log('Cleared existing users, properties, and bookings.');
  }

  // 1. Ensure Admin user exists
  let adminUser = await User.findOne({ email: 'admin@realtyindosys.com' });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'Indosys Admin',
      email: 'admin@realtyindosys.com',
      password: process.env.SEED_ADMIN_PASSWORD || 'Admin@123',
      phone: '+91 999 0535 239',
      role: 'ADMIN',
      avatar: 'https://ui-avatars.com/api/?name=Indosys+Admin&background=005ca8&color=fff',
    });
    console.log('Seeded Admin account: admin@realtyindosys.com / Admin@123');
  }

  // 2. Ensure Demo Buyer user exists
  let demoUser = await User.findOne({ email: 'buyer@realtyindosys.com' });
  if (!demoUser) {
    demoUser = await User.create({
      name: 'Rahul Verma',
      email: 'buyer@realtyindosys.com',
      password: process.env.SEED_USER_PASSWORD || 'User@123',
      phone: '+91 98111 22334',
      role: 'USER',
      avatar: 'https://ui-avatars.com/api/?name=Rahul+Verma&background=00a676&color=fff',
    });
    console.log('Seeded Demo Buyer account: buyer@realtyindosys.com / User@123');
  }

  // 3. Seed Properties if empty
  const existingPropCount = await Property.countDocuments();
  let seededProperties = [];
  if (existingPropCount === 0) {
    const docs = sampleProperties.map((prop) => ({
      ...prop,
      owner: adminUser._id,
    }));
    seededProperties = await Property.insertMany(docs);
    console.log(`Seeded ${seededProperties.length} properties.`);
  } else {
    seededProperties = await Property.find().limit(5);
    console.log(`Skipped property seed (${existingPropCount} properties already exist).`);
  }

  // 4. Seed sample favorites & bookings if empty
  if (demoUser.favorites.length === 0 && seededProperties.length >= 2) {
    demoUser.favorites = [seededProperties[0]._id, seededProperties[1]._id];
    await demoUser.save();
  }

  const existingBookingsCount = await Booking.countDocuments();
  if (existingBookingsCount === 0 && seededProperties.length >= 2) {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const nextWeek = new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0];

    await Booking.insertMany([
      {
        property: seededProperties[0]._id,
        user: demoUser._id,
        date: tomorrow,
        time: '11:00 AM',
        phone: demoUser.phone,
        notes: 'Interested in 3 BHK corner unit facing the central park.',
        status: 'CONFIRMED',
      },
      {
        property: seededProperties[1]._id,
        user: demoUser._id,
        date: nextWeek,
        time: '04:00 PM',
        phone: demoUser.phone,
        notes: 'Would like to inspect clubhouse and terrace plunge pool.',
        status: 'PENDING',
      },
    ]);
    console.log('Seeded 2 sample site visit bookings.');
  }
};

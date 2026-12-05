import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import User from '../models/User.js';
import Property from '../models/Property.js';
import Booking from '../models/Booking.js';
import { sampleProperties } from '../../database/sampleProperties.js';

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
}

const runE2EVerification = async () => {
  let mongod;
  let server;

  try {
    console.log('1. Starting MongoMemoryServer (real mongod engine)...');
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);
    console.log('   Connected Mongoose to:', uri);

    console.log('2. Seeding admin user and sample properties...');
    const admin = await User.create({
      name: 'Indosys Admin',
      email: 'admin@realtyindosys.com',
      password: 'Admin@123',
      role: 'ADMIN',
    });
    const docs = sampleProperties.map((p) => ({ ...p, owner: admin._id }));
    await Property.insertMany(docs);
    console.log(`   Seeded ${docs.length} properties and admin account.`);

    console.log('3. Starting Express API server...');
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', resolve);
    });
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}/api`;
    console.log(`   Express API listening at ${baseUrl}`);

    const req = async (path, options = {}) => {
      const res = await fetch(`${baseUrl}${path}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
        },
        method: options.method || 'GET',
        body: options.body ? JSON.stringify(options.body) : undefined,
      });
      const json = await res.json();
      return { status: res.status, json };
    };

    // Health check
    const health = await req('/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.database, 'connected');
    console.log('   [PASS] GET /api/health');

    // Validation checks on Signup
    const badReg = await req('/auth/register', {
      method: 'POST',
      body: { name: 'A', email: 'not-an-email', password: '   ' },
    });
    assert.equal(badReg.status, 400);
    console.log('   [PASS] POST /api/auth/register rejects invalid inputs (400)');

    // Signup -> MongoDB
    const signupPayload = {
      name: 'Test Buyer',
      email: 'TestBuyer@RealtyIndosys.com',
      password: 'Password@123',
      phone: '+91 99999 11111',
    };
    const reg = await req('/auth/register', {
      method: 'POST',
      body: signupPayload,
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.json.token);
    assert.equal(reg.json.user.email, 'testbuyer@realtyindosys.com');
    assert.equal(reg.json.user.password, undefined);

    // Verify user saved in MongoDB with bcrypt hash (never plaintext)
    const dbUser = await User.findOne({ email: 'testbuyer@realtyindosys.com' }).select('+password');
    assert.ok(dbUser, 'Registered user must exist in MongoDB');
    assert.notEqual(dbUser.password, signupPayload.password);
    assert.ok(dbUser.password.startsWith('$2'), 'Password must be bcrypt-hashed');
    console.log('   [PASS] POST /api/auth/register stores bcrypt-hashed user in MongoDB');

    // Duplicate email check
    const dupReg = await req('/auth/register', {
      method: 'POST',
      body: signupPayload,
    });
    assert.equal(dupReg.status, 409);
    console.log('   [PASS] POST /api/auth/register rejects duplicate email (409)');

    // Wrong password rejection
    const badLogin = await req('/auth/login', {
      method: 'POST',
      body: { email: 'testbuyer@realtyindosys.com', password: 'WrongPassword!' },
    });
    assert.equal(badLogin.status, 401);
    console.log('   [PASS] POST /api/auth/login rejects invalid password (401)');

    // Login with newly registered credentials -> JWT
    const userLogin = await req('/auth/login', {
      method: 'POST',
      body: { email: 'testbuyer@realtyindosys.com', password: 'Password@123' },
    });
    assert.equal(userLogin.status, 200);
    assert.ok(userLogin.json.token);
    assert.equal(userLogin.json.user.email, 'testbuyer@realtyindosys.com');
    const userToken = userLogin.json.token;
    console.log('   [PASS] POST /api/auth/login succeeds with newly registered credentials');

    // Login as admin
    const adminLogin = await req('/auth/login', {
      method: 'POST',
      body: { email: 'admin@realtyindosys.com', password: 'Admin@123' },
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.json.user.role, 'ADMIN');
    const adminToken = adminLogin.json.token;
    console.log('   [PASS] POST /api/auth/login (ADMIN)');

    // Dashboard session & data endpoints for newly logged-in user
    const me = await req('/auth/me', { token: userToken });
    assert.equal(me.status, 200);
    assert.equal(me.json.user.email, 'testbuyer@realtyindosys.com');

    const [dashFavs, dashBookings, dashListings] = await Promise.all([
      req('/favorites', { token: userToken }),
      req('/bookings/my', { token: userToken }),
      req('/properties/my-listings', { token: userToken }),
    ]);
    assert.equal(dashFavs.status, 200);
    assert.equal(dashBookings.status, 200);
    assert.equal(dashListings.status, 200);
    console.log('   [PASS] Dashboard endpoints (/auth/me, /favorites, /bookings/my, /properties/my-listings)');

    // List properties & filters
    const listAll = await req('/properties');
    assert.equal(listAll.status, 200);
    assert.equal(listAll.json.data.length, sampleProperties.length);

    const listRent = await req('/properties?status=rent&city=Gurugram');
    assert.equal(listRent.status, 200);
    assert.ok(listRent.json.data.length >= 1);
    assert.ok(listRent.json.data.every((p) => p.status === 'For Rent'));
    console.log('   [PASS] GET /api/properties (list + filters)');

    // Create property
    const created = await req('/properties', {
      method: 'POST',
      token: userToken,
      body: {
        title: 'E2E Test Penthouse Noida',
        description: 'Spacious 4 BHK penthouse verified during E2E test suite.',
        price: 22500000,
        location: 'Noida, UP',
        locality: 'Sector 44',
        address: 'Tower A, Sector 44, Noida',
        type: 'Apartment',
        status: 'For Sale',
        bedrooms: 4,
        bathrooms: 4,
        area: 2600,
      },
    });
    assert.equal(created.status, 201);
    const createdId = created.json.data.id;
    console.log('   [PASS] POST /api/properties');

    // Verify it appears in my-listings
    const myListingsAfter = await req('/properties/my-listings', { token: userToken });
    assert.equal(myListingsAfter.json.data.length, 1);

    // Get by ID & update property
    const detail = await req(`/properties/${createdId}`);
    assert.equal(detail.status, 200);
    assert.equal(detail.json.data.title, 'E2E Test Penthouse Noida');

    const updated = await req(`/properties/${createdId}`, {
      method: 'PUT',
      token: userToken,
      body: { price: 23000000 },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.json.data.price, 23000000);
    console.log('   [PASS] GET & PUT /api/properties/:id');

    // Favorites toggle & list
    const favAdd = await req(`/favorites/${createdId}`, { method: 'POST', token: userToken });
    assert.equal(favAdd.status, 200);
    assert.equal(favAdd.json.action, 'added');
    assert.ok(favAdd.json.favoriteIds.includes(createdId));

    const favList = await req('/favorites', { token: userToken });
    assert.equal(favList.status, 200);
    assert.equal(favList.json.data.length, 1);
    console.log('   [PASS] POST & GET /api/favorites');

    // Bookings create, admin confirm, user cancel
    const bkCreate = await req('/bookings', {
      method: 'POST',
      token: userToken,
      body: {
        propertyId: createdId,
        date: '2026-12-20',
        time: '11:00 AM',
        phone: '+91 99999 11111',
      },
    });
    assert.equal(bkCreate.status, 201);
    const bookingId = bkCreate.json.data.id;

    const bkConfirm = await req(`/bookings/${bookingId}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'CONFIRMED' },
    });
    assert.equal(bkConfirm.status, 200);
    assert.equal(bkConfirm.json.data.status, 'CONFIRMED');

    const bkCancel = await req(`/bookings/${bookingId}/status`, {
      method: 'PATCH',
      token: userToken,
      body: { status: 'CANCELLED' },
    });
    assert.equal(bkCancel.status, 200);
    assert.equal(bkCancel.json.data.status, 'CANCELLED');
    console.log('   [PASS] POST & PATCH /api/bookings');

    // Inquiries
    const inq = await req('/inquiries', {
      method: 'POST',
      body: {
        propertyId: createdId,
        name: 'Test Buyer',
        email: 'testbuyer@realtyindosys.com',
        phone: '+91 99999 11111',
        message: 'Interested in scheduling a call.',
      },
    });
    assert.equal(inq.status, 201);
    console.log('   [PASS] POST /api/inquiries');

    // Delete property & verify cleanup
    const del = await req(`/properties/${createdId}`, {
      method: 'DELETE',
      token: userToken,
    });
    assert.equal(del.status, 200);

    const afterDel = await req(`/properties/${createdId}`);
    assert.equal(afterDel.status, 404);
    const bookingsAfterDel = await Booking.countDocuments({ property: createdId });
    assert.equal(bookingsAfterDel, 0);
    console.log('   [PASS] DELETE /api/properties/:id (+ booking cleanup)');

    console.log('\nALL SIGNUP -> MONGODB -> LOGIN -> DASHBOARD E2E CHECKS PASSED!');
  } finally {
    if (server) await new Promise((r) => server.close(r));
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  }
};

runE2EVerification().catch((err) => {
  console.error('E2E Verification failed:', err);
  process.exit(1);
});

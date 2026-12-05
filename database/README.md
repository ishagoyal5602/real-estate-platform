# Database Setup & Seed Guide

RealtyIndosys uses **MongoDB** with **Mongoose** schemas defined in `backend/models/`.

## Collections

1. **users** (`backend/models/User.js`)
   - Stores registered buyers, owners, and administrators (`role`: `USER` | `ADMIN`).
   - Passwords are hashed using `bcryptjs`.
   - Stores `favorites` as an array of `Property` ObjectIds.

2. **properties** (`backend/models/Property.js`)
   - Stores property listings (`For Sale` | `For Rent`), location, locality, BHK, bathrooms, area (sq.ft.), furnishing, possession status, amenities, images, and agent details.
   - Indexed for text search and filtered queries.

3. **bookings** (`backend/models/Booking.js`)
   - Stores scheduled property site visits (`PENDING` | `CONFIRMED` | `CANCELLED`) linked to `User` and `Property`.

4. **inquiries** (`backend/models/Inquiry.js`)
   - Stores contact/callback requests submitted from property detail pages.

## Seeding Sample Data

Ensure MongoDB is running locally (or `MONGO_URI` in `backend/.env` points to your MongoDB Atlas cluster), then run:

```bash
# Seed only if collections are empty
npm run seed

# Wipe and re-seed fresh sample data
npm run seed:reset
```

## Default Seeded Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@realtyindosys.com` | `Admin@123` |
| Buyer | `buyer@realtyindosys.com` | `User@123` |

# Local Setup Guide

## Prerequisites

- **Node.js** v18+ and **npm** v9+
- **MongoDB** (either a local MongoDB Community Server running on `mongodb://127.0.0.1:27017` or a MongoDB Atlas connection URI)

---

## Step 1: Configure Environment Variables

Copy the example environment files and customize if needed:

```bash
# Backend environment
cp backend/.env.example backend/.env

# Frontend environment (optional, Vite proxies /api to localhost:5000 by default)
cp frontend/.env.example frontend/.env
```

In `backend/.env`, verify:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/realtyindosys
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

---

## Step 2: Install Dependencies

From the repository root:

```bash
npm run install:all
```

---

## Step 3: Seed Sample Property Data

Make sure MongoDB is running, then run:

```bash
npm run seed
```

To wipe and re-seed fresh sample data at any time:

```bash
npm run seed:reset
```

Default seeded credentials:
- **Admin:** `admin@realtyindosys.com` / `Admin@123`
- **Buyer:** `buyer@realtyindosys.com` / `User@123`

---

## Step 4: Run the Application

Run both the Express API (`http://localhost:5000`) and React Vite frontend (`http://localhost:3000`) concurrently:

```bash
npm run dev
```

Or run them in separate terminals:
```bash
# Terminal 1
npm run dev:backend

# Terminal 2
npm run dev:frontend
```

---

## Step 5: Production Frontend Build

```bash
npm run build
```
The optimized static bundle is generated in `frontend/dist/`.

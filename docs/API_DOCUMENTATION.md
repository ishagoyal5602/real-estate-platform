# RealtyIndosys REST API Documentation

Base URL: `http://localhost:5000/api`

Protected routes require the header:
```http
Authorization: Bearer <jwt_token>
```

---

## 1. Health Check
- **GET** `/health`
- Returns API and MongoDB connection status.

---

## 2. Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/register` | Public | Register a new user (`name`, `email`, `password`, optional `phone`) |
| `POST` | `/auth/login` | Public | Authenticate user (`email`, `password`) and receive JWT + user |
| `GET` | `/auth/me` | Protected | Get currently authenticated user profile |
| `PUT` | `/auth/profile` | Protected | Update `name`, `phone`, or `avatar` |

---

## 3. Properties (`/api/properties`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/properties` | Public | List & filter properties. Query params: `search`, `status` (`buy`\|`rent`\|`For Sale`\|`For Rent`), `type`, `city`, `minPrice`, `maxPrice`, `beds`, `featured`, `amenities`, `sort` (`newest`\|`price_asc`\|`price_desc`\|`area_desc`), `page`, `limit` |
| `GET` | `/properties/my-listings` | Protected | Fetch properties created by the authenticated user |
| `GET` | `/properties/:id` | Public | Get full property details by ID |
| `POST` | `/properties` | Protected | Create a new property listing |
| `PUT` / `PATCH` | `/properties/:id` | Owner or Admin | Update an existing property |
| `DELETE` | `/properties/:id` | Owner or Admin | Delete a property and clean up related bookings/favorites |

---

## 4. Favorites (`/api/favorites`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/favorites` | Protected | Get user's saved property objects and `favoriteIds` |
| `POST` | `/favorites/:propertyId` | Protected | Toggle property in user's favorites (`added` or `removed`) |

---

## 5. Bookings (`/api/bookings`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/bookings` | Protected | Schedule a site visit (`propertyId`, `date`, `time`, optional `phone`, `notes`) |
| `GET` | `/bookings/my` | Protected | Get bookings for the logged-in user |
| `GET` | `/bookings/all` | Admin | Get all bookings across all users |
| `PATCH` | `/bookings/:id/status` | Owner (cancel only) / Admin | Update booking status (`PENDING`, `CONFIRMED`, `CANCELLED`) |

---

## 6. Inquiries (`/api/inquiries`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/inquiries` | Public / Optional Auth | Submit a property contact inquiry (`propertyId`, `name`, `email`, `phone`, `message`) |
| `GET` | `/inquiries` | Admin | Retrieve all property inquiries |

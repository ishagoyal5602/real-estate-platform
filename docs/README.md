# RealtyIndosys — MERN Stack Real Estate Platform

**RealtyIndosys** is a full-stack real estate discovery, listing, and site-visit booking platform built with the **MERN Stack** (MongoDB, Express.js, React JSX + Vite, Node.js) and styled with a modern, responsive portal experience inspired by Indian property marketplaces.

## Key Features

- **Property Search & Discovery**: Tabbed search (Buy, Rent, Commercial, New Projects), city quick-filter, property type filters, budget range slider, BHK selector, and sorting.
- **Property Details & Gallery**: Multi-photo lightbox viewer, INR Lac/Cr formatting + price/sq.ft., society amenities, Google Maps integration, advisor inquiry form, and interactive site-visit scheduling.
- **JWT Authentication & Role Access**: Secure registration, sign-in, password hashing (`bcryptjs`), persistent sessions, and role-based access (`USER`, `ADMIN`).
- **User Dashboard**: Track scheduled site visits (with cancel option), manage saved/favorite properties, and post/edit/delete your own property listings.
- **Admin Console**: Overview KPIs, full property CRUD, featured listing toggles, and booking status management (`PENDING`, `CONFIRMED`, `CANCELLED`).

## Project Structure

```
indosys-RealEstate-Project-main/
├── frontend/          # React (JSX) + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── assets/    # RealtyIndosys brand assets
│   │   ├── components/# Navbar, PropertyCard, PropertyFormModal, Footer
│   │   ├── context/   # AuthContext, DataContext
│   │   ├── pages/     # Home, Properties, PropertyDetails, Login, Dashboard, Admin, Bricks
│   │   ├── services/  # Axios REST API client
│   │   └── utils/     # INR currency & area formatters
├── backend/           # Node.js + Express REST API
│   ├── config/        # MongoDB connection
│   ├── controllers/   # Auth, Properties, Favorites, Bookings, Inquiries
│   ├── middleware/    # JWT protect, adminOnly, centralized error handling
│   ├── models/        # User, Property, Booking, Inquiry schemas
│   ├── routes/        # RESTful route definitions
│   └── utils/         # Validators & JWT helpers
├── database/          # Seed script & sample Indian real estate dataset
└── docs/              # Documentation, API reference, and setup guide
```

## Documentation

- [Setup Guide](./SETUP_GUIDE.md)
- [API Documentation](./API_DOCUMENTATION.md)
- [Database Guide](../database/README.md)

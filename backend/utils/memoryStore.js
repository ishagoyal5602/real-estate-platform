import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { sampleProperties } from '../../database/sampleProperties.js';

let active = false;
let store = {
  users: [],
  properties: [],
  bookings: [],
  inquiries: [],
};

const deterministicId = (seed) =>
  crypto.createHash('md5').update(String(seed)).digest('hex').slice(0, 24);

const newObjectId = () => crypto.randomBytes(12).toString('hex');

const clone = (val) => JSON.parse(JSON.stringify(val));

export const isMemoryStoreActive = () =>
  active && mongoose.connection.readyState !== 1;

export const sanitizeUser = (user) => {
  if (!user) return null;
  const { password: _password, ...rest } = user;
  return {
    ...clone(rest),
    id: user._id,
  };
};

const attachUserMethods = (user) => {
  if (!user) return null;
  return {
    ...user,
    toJSON() {
      return sanitizeUser(this);
    },
  };
};

const formatBooking = (booking) => {
  const prop = store.properties.find((p) => p._id === booking.property);
  const usr = store.users.find((u) => u._id === booking.user);
  return {
    ...clone(booking),
    id: booking._id,
    propertyId: booking.property,
    userId: booking.user,
    property: prop
      ? {
          _id: prop._id,
          id: prop._id,
          title: prop.title,
          location: prop.location,
          price: prop.price,
          images: prop.images,
          status: prop.status,
          address: prop.address,
          type: prop.type,
        }
      : null,
    user: usr
      ? {
          _id: usr._id,
          id: usr._id,
          name: usr.name,
          email: usr.email,
          phone: usr.phone,
        }
      : null,
  };
};

export const initMemoryStore = async () => {
  if (active && store.properties.length > 0) return;

  const now = new Date().toISOString();
  const adminId = deterministicId('user:admin@realtyindosys.com');
  const buyerId = deterministicId('user:buyer@realtyindosys.com');

  const adminPasswordHash = await bcrypt.hash(
    process.env.SEED_ADMIN_PASSWORD || 'Admin@123',
    10
  );
  const buyerPasswordHash = await bcrypt.hash(
    process.env.SEED_USER_PASSWORD || 'User@123',
    10
  );

  const seededProperties = sampleProperties.map((prop, idx) => {
    const id = deterministicId(`property:${idx}:${prop.title}`);
    return {
      _id: id,
      id,
      furnishing: 'Semi-Furnished',
      possessionStatus: 'Ready to Move',
      postedByType: 'Builder',
      isFeatured: false,
      isVerified: true,
      amenities: [],
      ...clone(prop),
      owner: adminId,
      createdAt: new Date(Date.now() - idx * 60000).toISOString(),
      updatedAt: now,
    };
  });

  const adminUser = {
    _id: adminId,
    id: adminId,
    name: 'Indosys Admin',
    email: 'admin@realtyindosys.com',
    password: adminPasswordHash,
    phone: '+91 999 0535 239',
    role: 'ADMIN',
    avatar: 'https://ui-avatars.com/api/?name=Indosys+Admin&background=005ca8&color=fff',
    favorites: [],
    createdAt: now,
    updatedAt: now,
  };

  const demoUser = {
    _id: buyerId,
    id: buyerId,
    name: 'Rahul Verma',
    email: 'buyer@realtyindosys.com',
    password: buyerPasswordHash,
    phone: '+91 98111 22334',
    role: 'USER',
    avatar: 'https://ui-avatars.com/api/?name=Rahul+Verma&background=00a676&color=fff',
    favorites: seededProperties.slice(0, 2).map((p) => p._id),
    createdAt: now,
    updatedAt: now,
  };

  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const nextWeek = new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0];

  const seededBookings =
    seededProperties.length >= 2
      ? [
          {
            _id: deterministicId('booking:1'),
            property: seededProperties[0]._id,
            user: buyerId,
            date: tomorrow,
            time: '11:00 AM',
            phone: demoUser.phone,
            notes: 'Interested in 3 BHK corner unit facing the central park.',
            status: 'CONFIRMED',
            createdAt: now,
            updatedAt: now,
          },
          {
            _id: deterministicId('booking:2'),
            property: seededProperties[1]._id,
            user: buyerId,
            date: nextWeek,
            time: '04:00 PM',
            phone: demoUser.phone,
            notes: 'Would like to inspect clubhouse and terrace plunge pool.',
            status: 'PENDING',
            createdAt: now,
            updatedAt: now,
          },
        ]
      : [];

  store = {
    users: [adminUser, demoUser],
    properties: seededProperties,
    bookings: seededBookings,
    inquiries: [],
  };
  active = true;
};

export const memUser = {
  findByEmail(email) {
    const u = store.users.find((item) => item.email === email);
    return attachUserMethods(u);
  },
  findById(id) {
    const u = store.users.find((item) => item._id === String(id));
    return attachUserMethods(u);
  },
  async create({ name, email, password, phone = '', role = 'USER' }) {
    const now = new Date().toISOString();
    const id = newObjectId();
    const passwordHash = await bcrypt.hash(password, 10);
    const encoded = encodeURIComponent(name || 'User');
    const user = {
      _id: id,
      id,
      name,
      email,
      password: passwordHash,
      phone,
      role,
      avatar: `https://ui-avatars.com/api/?name=${encoded}&background=005ca8&color=fff`,
      favorites: [],
      createdAt: now,
      updatedAt: now,
    };
    store.users.push(user);
    return attachUserMethods(user);
  },
  async comparePassword(user, candidate) {
    if (typeof candidate !== 'string' || !candidate || !user?.password) return false;
    return bcrypt.compare(candidate, user.password);
  },
  updateById(id, updates) {
    const user = store.users.find((item) => item._id === String(id));
    if (!user) return null;
    Object.assign(user, updates, { updatedAt: new Date().toISOString() });
    return attachUserMethods(user);
  },
};

export const memProperty = {
  query(queryParams) {
    const {
      search = '',
      status = 'all',
      type = 'All',
      city = 'All',
      minPrice,
      maxPrice,
      beds,
      featured,
      amenities,
      sort = 'newest',
      page = 1,
      limit = 50,
    } = queryParams;

    let list = [...store.properties];

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      list = list.filter((p) =>
        [p.title, p.location, p.locality, p.address, p.description]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(q))
      );
    }

    if (status && status !== 'all' && status !== 'All') {
      if (status.toLowerCase() === 'buy' || status === 'For Sale') {
        list = list.filter((p) => p.status === 'For Sale');
      } else if (status.toLowerCase() === 'rent' || status === 'For Rent') {
        list = list.filter((p) => p.status === 'For Rent');
      }
    }

    if (type && type !== 'All' && type !== 'All Property Types') {
      list = list.filter((p) => p.type === type);
    }

    if (city && city !== 'All' && city !== 'All Cities') {
      const c = String(city).trim().toLowerCase();
      list = list.filter((p) => (p.location || '').toLowerCase().includes(c));
    }

    if (minPrice !== undefined && minPrice !== '') {
      const minP = Number(minPrice);
      list = list.filter((p) => p.price >= minP);
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      const maxP = Number(maxPrice);
      list = list.filter((p) => p.price <= maxP);
    }

    if (beds && beds !== 'Any') {
      const parsedBeds = parseInt(beds, 10);
      if (!Number.isNaN(parsedBeds)) {
        list = list.filter((p) => p.bedrooms >= parsedBeds);
      }
    }

    if (featured === 'true') {
      list = list.filter((p) => p.isFeatured);
    }

    if (amenities && String(amenities).trim()) {
      const amenityList = String(amenities)
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);
      if (amenityList.length > 0) {
        list = list.filter((p) =>
          amenityList.every((a) => (p.amenities || []).includes(a))
        );
      }
    }

    if (sort === 'price_asc' || sort === 'asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc' || sort === 'desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sort === 'area_desc') {
      list.sort((a, b) => b.area - a.area);
    } else if (sort === 'newest') {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      list.sort(
        (a, b) =>
          Number(b.isFeatured) - Number(a.isFeatured) ||
          new Date(b.createdAt) - new Date(a.createdAt)
      );
    }

    const total = list.length;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;
    const paged = list.slice(skip, skip + limitNum).map((p) => clone(p));
    const cities = [...new Set(store.properties.map((p) => p.location).filter(Boolean))].sort();

    return {
      properties: paged,
      cities,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
    };
  },
  findById(id, { populateOwner = false } = {}) {
    const prop = store.properties.find((p) => p._id === String(id));
    if (!prop) return null;
    const result = clone(prop);
    if (populateOwner && prop.owner) {
      const owner = store.users.find((u) => u._id === prop.owner);
      if (owner) {
        result.owner = {
          _id: owner._id,
          id: owner._id,
          name: owner.name,
          email: owner.email,
          avatar: owner.avatar,
        };
      }
    }
    return result;
  },
  findByOwner(ownerId) {
    return store.properties
      .filter((p) => p.owner === String(ownerId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((p) => clone(p));
  },
  create(data) {
    const now = new Date().toISOString();
    const id = newObjectId();
    const prop = {
      _id: id,
      id,
      ...clone(data),
      owner: String(data.owner),
      createdAt: now,
      updatedAt: now,
    };
    store.properties.unshift(prop);
    return clone(prop);
  },
  updateById(id, updates) {
    const prop = store.properties.find((p) => p._id === String(id));
    if (!prop) return null;
    Object.assign(prop, clone(updates), { updatedAt: new Date().toISOString() });
    return clone(prop);
  },
  deleteById(id) {
    const targetId = String(id);
    store.properties = store.properties.filter((p) => p._id !== targetId);
    store.bookings = store.bookings.filter((b) => b.property !== targetId);
    for (const user of store.users) {
      user.favorites = (user.favorites || []).filter((fid) => fid !== targetId);
    }
  },
};

export const memFavorite = {
  getAll(userId) {
    const user = store.users.find((u) => u._id === String(userId));
    const favIds = (user?.favorites || []).filter((fid) =>
      store.properties.some((p) => p._id === fid)
    );
    const favoriteProperties = favIds
      .map((fid) => store.properties.find((p) => p._id === fid))
      .filter(Boolean)
      .map((p) => clone(p));
    return { favoriteProperties, favoriteIds: [...favIds] };
  },
  toggle(userId, propertyId) {
    const user = store.users.find((u) => u._id === String(userId));
    const prop = store.properties.find((p) => p._id === String(propertyId));
    if (!prop) return { notFound: true };
    const idx = user.favorites.findIndex((fid) => fid === String(propertyId));
    let action;
    if (idx >= 0) {
      user.favorites.splice(idx, 1);
      action = 'removed';
    } else {
      user.favorites.push(prop._id);
      action = 'added';
    }
    user.updatedAt = new Date().toISOString();
    return { action, favoriteIds: [...user.favorites] };
  },
};

export const memBooking = {
  create(data) {
    const now = new Date().toISOString();
    const id = newObjectId();
    const booking = {
      _id: id,
      ...clone(data),
      property: String(data.property),
      user: String(data.user),
      status: data.status || 'PENDING',
      createdAt: now,
      updatedAt: now,
    };
    store.bookings.unshift(booking);
    return formatBooking(booking);
  },
  findByUser(userId) {
    return store.bookings
      .filter((b) => b.user === String(userId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(formatBooking);
  },
  findAll() {
    return [...store.bookings]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(formatBooking);
  },
  findRawById(id) {
    return store.bookings.find((b) => b._id === String(id)) || null;
  },
  updateStatus(id, status) {
    const booking = store.bookings.find((b) => b._id === String(id));
    if (!booking) return null;
    booking.status = status;
    booking.updatedAt = new Date().toISOString();
    return formatBooking(booking);
  },
};

export const memInquiry = {
  create(data) {
    const now = new Date().toISOString();
    const id = newObjectId();
    const inquiry = {
      _id: id,
      id,
      ...clone(data),
      property: String(data.property),
      user: data.user ? String(data.user) : undefined,
      createdAt: now,
      updatedAt: now,
    };
    store.inquiries.unshift(inquiry);
    return clone(inquiry);
  },
  findAll() {
    return [...store.inquiries]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((inq) => {
        const prop = store.properties.find((p) => p._id === inq.property);
        return {
          ...clone(inq),
          property: prop
            ? { _id: prop._id, id: prop._id, title: prop.title, location: prop.location, price: prop.price }
            : null,
        };
      });
  },
};

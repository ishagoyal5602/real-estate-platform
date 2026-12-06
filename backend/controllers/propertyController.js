import Property from '../models/Property.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import { validatePropertyInput } from '../utils/validators.js';
import { isMemoryStoreActive, memProperty } from '../utils/memoryStore.js';

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getProperties = async (req, res, next) => {
  try {
    if (isMemoryStoreActive()) {
      const result = memProperty.query(req.query);
      return res.json({
        success: true,
        data: result.properties,
        cities: result.cities,
        pagination: result.pagination,
      });
    }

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
    } = req.query;

    const filter = {};

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [
        { title: regex },
        { location: regex },
        { locality: regex },
        { address: regex },
        { description: regex },
      ];
    }

    if (status && status !== 'all' && status !== 'All') {
      if (status.toLowerCase() === 'buy' || status === 'For Sale') {
        filter.status = 'For Sale';
      } else if (status.toLowerCase() === 'rent' || status === 'For Rent') {
        filter.status = 'For Rent';
      }
    }

    if (type && type !== 'All' && type !== 'All Property Types') {
      filter.type = type;
    }

    if (city && city !== 'All' && city !== 'All Cities') {
      filter.location = new RegExp(escapeRegex(String(city).trim()), 'i');
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
    }

    if (beds && beds !== 'Any') {
      const parsedBeds = parseInt(beds, 10);
      if (!Number.isNaN(parsedBeds)) {
        filter.bedrooms = { $gte: parsedBeds };
      }
    }

    if (featured === 'true') {
      filter.isFeatured = true;
    }

    if (amenities && String(amenities).trim()) {
      const amenityList = String(amenities)
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);
      if (amenityList.length > 0) {
        filter.amenities = { $all: amenityList };
      }
    }

    let sortSpec = { isFeatured: -1, createdAt: -1 };
    if (sort === 'price_asc' || sort === 'asc') sortSpec = { price: 1 };
    else if (sort === 'price_desc' || sort === 'desc') sortSpec = { price: -1 };
    else if (sort === 'area_desc') sortSpec = { area: -1 };
    else if (sort === 'newest') sortSpec = { createdAt: -1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [properties, total, cities] = await Promise.all([
      Property.find(filter).sort(sortSpec).skip(skip).limit(limitNum),
      Property.countDocuments(filter),
      Property.distinct('location'),
    ]);

    res.json({
      success: true,
      data: properties,
      cities: cities.sort(),
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getPropertyById = async (req, res, next) => {
  try {
    const property = isMemoryStoreActive()
      ? memProperty.findById(req.params.id, { populateOwner: true })
      : await Property.findById(req.params.id).populate('owner', 'name email avatar');
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.',
      });
    }

    res.json({
      success: true,
      data: property,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyProperties = async (req, res, next) => {
  try {
    const properties = isMemoryStoreActive()
      ? memProperty.findByOwner(req.user._id)
      : await Property.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json({
      success: true,
      data: properties,
    });
  } catch (error) {
    next(error);
  }
};

export const createProperty = async (req, res, next) => {
  try {
    const errors = validatePropertyInput(req.body, false);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const {
      title,
      description,
      price,
      location,
      locality,
      address,
      type,
      status,
      bedrooms = 2,
      bathrooms = 2,
      area = 1200,
      furnishing = 'Semi-Furnished',
      possessionStatus = 'Ready to Move',
      postedByType = 'Owner',
      images,
      amenities,
      isFeatured,
      agent,
    } = req.body;

    const cleanImages =
      Array.isArray(images) && images.filter(Boolean).length > 0
        ? images.filter(Boolean)
        : [
            'https://images.unsplash.com/photo-1600596542815-2a4d9f875528?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80',
          ];

    const cleanAmenities = Array.isArray(amenities)
      ? amenities.map((a) => String(a).trim()).filter(Boolean)
      : typeof amenities === 'string'
        ? amenities
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean)
        : ['Parking', 'Security', 'Power Backup'];

    const propertyPayload = {
      title: String(title).trim(),
      description: String(description).trim(),
      price: Number(price),
      location: String(location).trim(),
      locality: locality ? String(locality).trim() : '',
      address: String(address).trim(),
      type,
      status,
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      area: Number(area),
      furnishing,
      possessionStatus,
      postedByType,
      images: cleanImages,
      amenities: cleanAmenities,
      isFeatured: req.user.role === 'ADMIN' ? Boolean(isFeatured) : false,
      isVerified: req.user.role === 'ADMIN',
      agent: {
        name: agent?.name || req.user.name,
        phone: agent?.phone || req.user.phone || '+91 999 0535 239',
        email: agent?.email || req.user.email,
        image:
          agent?.image ||
          req.user.avatar ||
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      },
      owner: req.user._id,
    };

    const property = isMemoryStoreActive()
      ? memProperty.create(propertyPayload)
      : await Property.create(propertyPayload);

    res.status(201).json({
      success: true,
      message: 'Property listed successfully.',
      data: property,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProperty = async (req, res, next) => {
  try {
    const useMemory = isMemoryStoreActive();
    const property = useMemory
      ? memProperty.findById(req.params.id)
      : await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.',
      });
    }

    const isOwner = property.owner && property.owner.toString() === req.user._id.toString();
    if (req.user.role !== 'ADMIN' && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this property.',
      });
    }

    const errors = validatePropertyInput(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const allowedFields = [
      'title',
      'description',
      'price',
      'location',
      'locality',
      'address',
      'type',
      'status',
      'bedrooms',
      'bathrooms',
      'area',
      'furnishing',
      'possessionStatus',
      'postedByType',
      'images',
      'amenities',
      'agent',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
        if (!useMemory) property[field] = req.body[field];
      }
    }

    if (req.user.role === 'ADMIN') {
      if (req.body.isFeatured !== undefined) {
        updates.isFeatured = Boolean(req.body.isFeatured);
        if (!useMemory) property.isFeatured = Boolean(req.body.isFeatured);
      }
      if (req.body.isVerified !== undefined) {
        updates.isVerified = Boolean(req.body.isVerified);
        if (!useMemory) property.isVerified = Boolean(req.body.isVerified);
      }
    }

    const updated = useMemory
      ? memProperty.updateById(req.params.id, updates)
      : await property.save();

    res.json({
      success: true,
      message: 'Property updated successfully.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProperty = async (req, res, next) => {
  try {
    const useMemory = isMemoryStoreActive();
    const property = useMemory
      ? memProperty.findById(req.params.id)
      : await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.',
      });
    }

    const isOwner = property.owner && property.owner.toString() === req.user._id.toString();
    if (req.user.role !== 'ADMIN' && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this property.',
      });
    }

    if (useMemory) {
      memProperty.deleteById(property._id);
    } else {
      await Promise.all([
        Property.deleteOne({ _id: property._id }),
        Booking.deleteMany({ property: property._id }),
        User.updateMany({ favorites: property._id }, { $pull: { favorites: property._id } }),
      ]);
    }

    res.json({
      success: true,
      message: 'Property deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

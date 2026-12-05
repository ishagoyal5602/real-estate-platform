import mongoose from 'mongoose';

export const PROPERTY_TYPES = ['Apartment', 'House', 'Villa', 'Condo', 'Office'];
export const PROPERTY_STATUSES = ['For Sale', 'For Rent'];

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [100, 'Price must be at least 100'],
    },
    location: {
      type: String,
      required: [true, 'City / State location is required'],
      trim: true,
    },
    locality: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      required: [true, 'Street address is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: {
        values: PROPERTY_TYPES,
        message: 'Property type must be Apartment, House, Villa, Condo, or Office',
      },
      required: [true, 'Property type is required'],
    },
    status: {
      type: String,
      enum: {
        values: PROPERTY_STATUSES,
        message: 'Status must be For Sale or For Rent',
      },
      required: [true, 'Listing status is required'],
    },
    bedrooms: {
      type: Number,
      required: [true, 'Number of bedrooms is required'],
      min: [0, 'Bedrooms cannot be negative'],
    },
    bathrooms: {
      type: Number,
      required: [true, 'Number of bathrooms is required'],
      min: [0, 'Bathrooms cannot be negative'],
    },
    area: {
      type: Number,
      required: [true, 'Area in sq.ft. is required'],
      min: [100, 'Area must be at least 100 sq.ft.'],
    },
    furnishing: {
      type: String,
      enum: ['Unfurnished', 'Semi-Furnished', 'Furnished'],
      default: 'Semi-Furnished',
    },
    possessionStatus: {
      type: String,
      enum: ['Ready to Move', 'Under Construction'],
      default: 'Ready to Move',
    },
    postedByType: {
      type: String,
      enum: ['Owner', 'Builder', 'Dealer'],
      default: 'Builder',
    },
    images: {
      type: [String],
      default: [
        'https://images.unsplash.com/photo-1600596542815-2a4d9f875528?auto=format&fit=crop&w=800&q=80',
      ],
    },
    amenities: {
      type: [String],
      default: [],
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isVerified: {
      type: Boolean,
      default: true,
    },
    agent: {
      name: { type: String, default: 'RealtyIndosys Advisor' },
      phone: { type: String, default: '+91 999 0535 239' },
      email: { type: String, default: 'advisors@realtyindosys.com' },
      image: {
        type: String,
        default:
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      },
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        delete ret.__v;
        return ret;
      },
    },
  }
);

propertySchema.index({
  title: 'text',
  location: 'text',
  locality: 'text',
  address: 'text',
  description: 'text',
});
propertySchema.index({ status: 1, type: 1, price: 1, bedrooms: 1 });

const Property = mongoose.model('Property', propertySchema);
export default Property;

import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: [true, 'Property is required'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    date: {
      type: String,
      required: [true, 'Visit date is required'],
    },
    time: {
      type: String,
      required: [true, 'Visit time is required'],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    status: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'CANCELLED'],
      default: 'PENDING',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        if (ret.property && typeof ret.property === 'object' && ret.property._id) {
          ret.propertyId = ret.property._id.toString();
        } else if (ret.property) {
          ret.propertyId = ret.property.toString();
        }
        if (ret.user && typeof ret.user === 'object' && ret.user._id) {
          ret.userId = ret.user._id.toString();
        } else if (ret.user) {
          ret.userId = ret.user.toString();
        }
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;

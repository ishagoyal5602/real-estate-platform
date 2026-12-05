import Booking from '../models/Booking.js';
import Property from '../models/Property.js';

export const createBooking = async (req, res, next) => {
  try {
    const { propertyId, date, time, phone, notes } = req.body;

    if (!propertyId || !date || !time) {
      return res.status(400).json({
        success: false,
        message: 'Property, visit date, and time slot are required.',
      });
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.',
      });
    }

    const booking = await Booking.create({
      property: property._id,
      user: req.user._id,
      date: String(date),
      time: String(time),
      phone: phone ? String(phone).trim() : req.user.phone || '',
      notes: notes ? String(notes).trim() : '',
      status: 'PENDING',
    });

    const populated = await Booking.findById(booking._id)
      .populate('property', 'title location price images status')
      .populate('user', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Site visit requested successfully.',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('property', 'title location price images status address type')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('property', 'title location price images status')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['PENDING', 'CONFIRMED', 'CANCELLED'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking status.',
      });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    const isOwner = booking.user.toString() === req.user._id.toString();
    if (req.user.role !== 'ADMIN') {
      if (!isOwner || status !== 'CANCELLED') {
        return res.status(403).json({
          success: false,
          message: 'You are only authorized to cancel your own bookings.',
        });
      }
    }

    booking.status = status;
    await booking.save();

    const populated = await Booking.findById(booking._id)
      .populate('property', 'title location price images status')
      .populate('user', 'name email phone');

    res.json({
      success: true,
      message: `Booking status updated to ${status}.`,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

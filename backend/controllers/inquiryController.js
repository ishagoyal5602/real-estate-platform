import Inquiry from '../models/Inquiry.js';
import Property from '../models/Property.js';
import { validateEmail } from '../utils/validators.js';

export const createInquiry = async (req, res, next) => {
  try {
    const { propertyId, name, email, phone, message } = req.body;

    if (!propertyId || !name || !validateEmail(email) || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide property, name, valid email, phone, and message.',
      });
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.',
      });
    }

    const inquiry = await Inquiry.create({
      property: property._id,
      user: req.user?._id,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone).trim(),
      message: String(message).trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Your inquiry has been sent to the advisor.',
      data: inquiry,
    });
  } catch (error) {
    next(error);
  }
};

export const getInquiries = async (req, res, next) => {
  try {
    const inquiries = await Inquiry.find()
      .populate('property', 'title location price')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: inquiries,
    });
  } catch (error) {
    next(error);
  }
};

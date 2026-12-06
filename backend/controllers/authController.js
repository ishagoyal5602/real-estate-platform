import User from '../models/User.js';
import { signToken } from '../utils/jwt.js';
import { validateLoginInput, validateRegisterInput } from '../utils/validators.js';
import { isMemoryStoreActive, memUser } from '../utils/memoryStore.js';

export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};
    const errors = validateRegisterInput({ name, email, password, phone });

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    if (isMemoryStoreActive()) {
      const existing = memUser.findByEmail(normalizedEmail);
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email already exists. Please sign in instead.',
        });
      }
      const user = await memUser.create({
        name: String(name).trim(),
        email: normalizedEmail,
        password: String(password),
        phone: phone ? String(phone).trim() : '',
        role: 'USER',
      });
      const token = signToken(user._id.toString());
      return res.status(201).json({
        success: true,
        message: 'Account created successfully.',
        token,
        user: user.toJSON(),
      });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please sign in instead.',
      });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: String(password),
      phone: phone ? String(phone).trim() : '',
      role: 'USER',
    });

    const token = signToken(user._id.toString());

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const errors = validateLoginInput({ email, password });

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    if (isMemoryStoreActive()) {
      const user = memUser.findByEmail(normalizedEmail);
      if (!user || !(await memUser.comparePassword(user, String(password)))) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.',
        });
      }
      const token = signToken(user._id.toString());
      return res.json({
        success: true,
        message: 'Signed in successfully.',
        token,
        user: user.toJSON(),
      });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.comparePassword(String(password)))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = signToken(user._id.toString());

    res.json({
      success: true,
      message: 'Signed in successfully.',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    res.json({
      success: true,
      user: req.user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, avatar } = req.body || {};
    const updates = {};

    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (trimmed.length < 2 || trimmed.length > 80) {
        return res.status(400).json({
          success: false,
          message: 'Name must be between 2 and 80 characters.',
        });
      }
      updates.name = trimmed;
    }
    if (phone !== undefined) updates.phone = String(phone).trim();
    if (avatar !== undefined) updates.avatar = String(avatar).trim();

    if (isMemoryStoreActive()) {
      const updatedUser = memUser.updateById(req.user._id, updates);
      return res.json({
        success: true,
        message: 'Profile updated successfully.',
        user: updatedUser.toJSON(),
      });
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUser.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

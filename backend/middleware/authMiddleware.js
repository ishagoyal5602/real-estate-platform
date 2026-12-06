import User from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';
import { isMemoryStoreActive, memUser } from '../utils/memoryStore.js';

const findAuthUser = (id) =>
  isMemoryStoreActive() ? memUser.findById(id) : User.findById(id);

/**
 * Verifies Bearer JWT token and attaches the authenticated user to req.user.
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    const user = await findAuthUser(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User belonging to this token no longer exists.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session token. Please sign in again.',
    });
  }
};

/**
 * Optional auth middleware: attaches req.user if token is valid, otherwise continues anonymously.
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = verifyToken(token);
      const user = await findAuthUser(decoded.id);
      if (user) req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens
  }
  next();
};

/**
 * Restricts route access to ADMIN role users.
 */
export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Administrator privileges required.',
    });
  }
  next();
};

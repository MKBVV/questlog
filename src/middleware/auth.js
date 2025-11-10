import User from '../models/User.js';
import { UNAUTHORIZED, FORBIDDEN, HttpError } from '../utils/HttpError.js';

export const requireAuth = async (req, res, next) => {
  try {
    if (!req.session?.user?.id) {
      throw new HttpError(UNAUTHORIZED, 'Authentication required');
    }

    const user = await User.findById(req.session.user.id);
    if (!user) {
      throw new HttpError(UNAUTHORIZED, 'User not found');
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

export const requireRole = (...roles) => {
  return async (req, _res, next) => {
    try {
      if (!req.user) {
        throw new HttpError(UNAUTHORIZED, 'Authentication required');
      }

      if (!roles.includes(req.user.role)) {
        throw new HttpError(FORBIDDEN, 'Insufficient permissions');
      }

      next();
    } catch (err) {
      next(err);
    }
  };
};

export const requireAdmin = requireRole('admin');

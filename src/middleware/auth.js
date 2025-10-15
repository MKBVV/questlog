import User from '../models/User.js';
import { UNAUTHORIZED, FORBIDDEN, HttpError } from '../utils/HttpError.js';

export const requireAuth = async (req, _res, next) => {
  if (!req.session?.userId) {
    throw new HttpError(UNAUTHORIZED, 'Authentication required');
  }

  const user = await User.findById(req.session.userId);
  if (!user) {
    throw new HttpError(UNAUTHORIZED, 'User not found');
  }

  req.user = user;
  next();
};

export const requireRole = (...roles) => {
  return async (req, _res, next) => {
    if (!req.session?.userId) {
      throw new HttpError(UNAUTHORIZED, 'Authentication required');
    }

    const user = await User.findById(req.session.userId);
    if (!user) {
      throw new HttpError(UNAUTHORIZED, 'User not found');
    }

    if (!roles.includes(user.role)) {
      throw new HttpError(FORBIDDEN, 'Forbidden: Insufficient permissions');
    }

    req.user = user;
    next();
  };
};

export const requireAdmin = requireRole('admin');

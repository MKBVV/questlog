//authentication and authorization middleware for protected routes
import User from '../models/User.js';
import { UNAUTHORIZED, FORBIDDEN, HttpError } from '../utils/HttpError.js';

//checks if user is authenticated and attaches user to request
export const requireAuth = async (req, res, next) => {
  try {
    //checks if session and user exist
    if (!req.session?.user?.id) {
      throw new HttpError(UNAUTHORIZED, 'Authentication required');
    }

    //fetch full user data from database
    const user = await User.findById(req.session.user.id);
    if (!user) {
      throw new HttpError(UNAUTHORIZED, 'User not found');
    }

    //attach user to request for use in route handlers
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

//checks if user has required role
export const requireRole = (...roles) => {
  //returns middleware function that checks roles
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

//convenience middleware for requiring admin role
export const requireAdmin = requireRole('admin');

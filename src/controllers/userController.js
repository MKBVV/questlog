import { Router } from 'express';
import User from '../models/User.js';
import { validate } from '../middleware/validateRequest.js';
import { registerSchema, loginSchema } from '../utils/validator.js';
import { HttpError, BAD_REQUEST, UNAUTHORIZED, FORBIDDEN, NOT_FOUND } from '../utils/HttpError.js';

const router = Router();

router.get('/me', async (req, res) => {
  if (!req.session.userId) {
    throw new HttpError(UNAUTHORIZED, 'Not authenticated');
  }

  const user = await User.findById(req.session.userId).select('-passwordHash').exec();

  if (!user) {
    throw new HttpError(NOT_FOUND, 'User not found');
  }

  res.json(user);
});

router.get('/', async (req, res) => {
  if (!req.session.userId) {
    throw new HttpError(UNAUTHORIZED, 'Not authenticated');
  }

  const user = await User.findById(req.session.userId);
  if (user.role !== 'admin') {
    throw new HttpError(FORBIDDEN, 'Admin access required');
  }

  const users = await User.find().select('-passwordHash').exec();

  res.json(users);
});

router.put('/me', async (req, res) => {
  if (!req.session.userId) {
    throw new HttpError(UNAUTHORIZED, 'Not authenticated');
  }

  const updates = req.body;
  delete updates.passwordHash;
  delete updates.role;

  const user = await User.findByIdAndUpdate(req.session.userId, updates, { new: true }).select(
    '-passwordHash'
  );

  if (!user) {
    throw new HttpError(NOT_FOUND, 'User not found');
  }

  res.json(user);
});

export default router;

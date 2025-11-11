import { Router } from 'express';
import User from '../models/User.js';
import { HttpError, UNAUTHORIZED, FORBIDDEN, NOT_FOUND } from '../utils/HttpError.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user._id).select('-passwordHash').exec();
  if (!user) {
    throw new HttpError(NOT_FOUND, 'User not found');
  }
  res.json(user);
});

router.get('/', requireAuth, requireRole('admin'), async (_req, res) => {
  const users = await User.find().select('-passwordHash').exec();
  res.json(users);
});

router.put('/me', requireAuth, async (req, res) => {
  const updates = req.body;
  delete updates.passwordHash;
  delete updates.role;

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true })
    .select('-passwordHash')
    .exec();

  if (!user) {
    throw new HttpError(NOT_FOUND, 'User not found');
  }

  res.json({
    message: 'User updated successfully',
    user
  });
});

router.delete('/me', requireAuth, async (req, res) => {
  const result = await User.findByIdAndDelete(req.user._id).exec();

  if (!result) {
    throw new HttpError(NOT_FOUND, 'User not found');
  }

  req.session.destroy();

  res.status(204).end();
});

export default router;

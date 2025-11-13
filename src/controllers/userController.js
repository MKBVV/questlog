//handles user profile management and admin operations
import { Router } from 'express';
import User from '../models/User.js';
import { HttpError, UNAUTHORIZED, FORBIDDEN, NOT_FOUND } from '../utils/HttpError.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

//get current users profile
router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user._id).select('-passwordHash').exec();
  if (!user) {
    throw new HttpError(NOT_FOUND, 'User not found');
  }
  res.json(user);
});

//get all users but only for admin role
router.get('/', requireAuth, requireRole('admin'), async (_req, res) => {
  const users = await User.find().select('-passwordHash').exec();
  res.json(users);
});

//update current users profile
router.put('/me', requireAuth, async (req, res) => {
  const updates = req.body;
  //prevent changing sensitive fields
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

//delete current users account
router.delete('/me', requireAuth, async (req, res) => {
  const result = await User.findByIdAndDelete(req.user._id).exec();

  if (!result) {
    throw new HttpError(NOT_FOUND, 'User not found');
  }

  req.session.destroy();

  res.status(204).end();
});

export default router;

import express from 'express';
import User from '../models/User.js';
import { HttpError, BAD_REQUEST, UNAUTHORIZED, INTERNAL_SERVER_ERROR } from '../utils/HttpError.js';
import { registerSchema, loginSchema } from '../utils/validator.js';
import { validate } from '../middleware/validateRequest.js';

const router = express.Router();

router.post('/register', validate(registerSchema), async (req, res) => {
  const { email, password, username, role } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new HttpError(BAD_REQUEST, 'Email already exists');
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({
    email,
    username: username || email.split('@')[0],
    passwordHash,
    role: role || 'player'
  });

  req.session.userId = user._id.toString();

  res.status(201).json({
    message: 'User created successfully',
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role
    }
  });
});

router.post('/login', validate(loginSchema), async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });
  if (!user) {
    throw new HttpError(UNAUTHORIZED, 'Invalid credentials');
  }

  const passwordCorrect = await user.verifyPassword(password);
  if (!passwordCorrect) {
    throw new HttpError(UNAUTHORIZED, 'Invalid credentials');
  }

  req.session.userId = user._id.toString();

  res.status(200).json({
    message: 'Login successful',
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role
    }
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      throw new HttpError(INTERNAL_SERVER_ERROR, 'Could not log out');
    }
    res.clearCookie('sessionId');
    res.status(200).json({ message: 'Logout successful' });
  });
});

router.get('/me', async (req, res) => {
  if (req.session && req.session.userId) {
    const user = await User.findById(req.session.userId).select('-passwordHash');
    if (user) {
      res.status(200).json({
        authenticated: true,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role
        }
      });
    } else {
      res.status(401).json({ authenticated: false });
    }
  } else {
    res.status(401).json({ authenticated: false });
  }
});

export default router;

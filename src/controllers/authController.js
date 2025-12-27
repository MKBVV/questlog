//handles user authentication including registration login and logout
import { Router } from 'express';
import User from '../models/User.js';
import { HttpError, BAD_REQUEST, UNAUTHORIZED } from '../utils/HttpError.js';
import { registerSchema, loginSchema } from '../utils/validator.js';
import { validate } from '../middleware/validateRequest.js';

const router = Router();

//register endpoint creates new user accounts
router.post('/register', validate(registerSchema), async (req, res) => {
  const { email, password, username, role } = req.body;

  //check if email already exists in database
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new HttpError(BAD_REQUEST, 'Email already exists');
  }

  //hash password before storing and create new user
  const passwordHash = await User.hashPassword(password);
  const user = await User.create({
    email,
    username: username || email.split('@')[0],
    passwordHash,
    role: role || 'player'
  });

  //store user session data after successful registration
  req.session.user = {
    id: user._id.toString(),
    role: user.role
  };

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

//login endpoint authenticates existing users
router.post('/login', validate(loginSchema), async (req, res) => {
  const { username, password } = req.body;

  //find user by username
  const user = await User.findOne({ username });
  if (!user || !user.passwordHash) {
    throw new HttpError(UNAUTHORIZED, 'Invalid credentials');
  }

  //verify password matches stored hash; guard undefined hash to avoid 500
  const passwordCorrect = await user.verifyPassword(password);
  if (!passwordCorrect) {
    throw new HttpError(UNAUTHORIZED, 'Invalid credentials');
  }

  //create session for authenticated user
  req.session.user = {
    id: user._id.toString(),
    role: user.role
  };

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

//logout endpoint destroys user session
router.post('/logout', (req, res) => {
  //destroy session and clear cookie
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.clearCookie('sessionId');
    res.status(200).json({ message: 'Logout successful' });
  });
});

// /me endpoint returns current authenticated user data
router.get('/me', async (req, res) => {
  //checks if session and user exist before accessing id
  if (req.session?.user?.id) {
    const user = await User.findById(req.session.user.id).select('-passwordHash');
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

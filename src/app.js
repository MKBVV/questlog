import express from 'express';
import helmet from 'helmet';
import { errorHandler, unknownEndpoint } from './middleware/errorHandlers.js';
import { sessionMiddleware } from './middleware/session.js';
import { requireAuth, requireRole, requireAdmin } from './middleware/auth.js';

// Import routers
import authRouter from './controllers/authController.js';
import userRouter from './controllers/userController.js';
import questRouter from './controllers/questController.js';
import campaignRouter from './controllers/campaignController.js';
import characterRouter from './controllers/characterController.js';

const createApp = () => {
  const app = express();

  // Remember, middleware functions are called in the order that they're encountered

  // Trust first proxy (required for Render to properly handle HTTPS)
  // https://expressjs.com/en/guide/behind-proxies.html
  app.set('trust proxy', 1);

  // Middleware to parse JSON from request bodies
  app.use(express.json());

  // Security middleware
  app.use(helmet());

  // Session middleware
  app.use(sessionMiddleware());

  // Mount routes
  app.use('/api/auth', authRouter);
  app.use('/api/users', userRouter);
  app.use('/api/quests', questRouter);
  app.use('/api/campaigns', requireAuth, campaignRouter);
  app.use('/api/characters', requireAuth, characterRouter);

  // Important that this is at the end so that it only handles requests that did not match previous routes
  app.use(unknownEndpoint);
  // Important that this is at the end so that it handles errors from all routes
  app.use(errorHandler);

  return app;
};

export default createApp;

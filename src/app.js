// Force NODE_ENV to 'test' if not set (for Jest + Supertest)
if (!process.env.NODE_ENV) process.env.NODE_ENV = 'test';

import express from 'express';
import helmet from 'helmet';
import { errorHandler, unknownEndpoint } from './middleware/errorHandlers.js';
import { sessionMiddleware } from './middleware/session.js';
import { requireAuth } from './middleware/auth.js';

// Routers
import authRouter from './controllers/authController.js';
import userRouter from './controllers/userController.js';
import questRouter from './controllers/questController.js';
import campaignRouter from './controllers/campaignController.js';
import characterRouter from './controllers/characterController.js';

const createApp = () => {
  const app = express();

  app.set('trust proxy', 1);

  app.use(express.json());
  app.use(helmet());

  // shared session instance
  app.use(sessionMiddleware);

  // Routes
  app.use('/api/auth', authRouter);
  app.use('/api/users', userRouter);
  app.use('/api/quests', requireAuth, questRouter);
  app.use('/api/campaigns', requireAuth, campaignRouter);
  app.use('/api/characters', requireAuth, characterRouter);

  app.use(unknownEndpoint);
  app.use(errorHandler);

  return app;
};

export default createApp;

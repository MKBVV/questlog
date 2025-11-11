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
import dndRouter from './controllers/dndController.js';
import diceRouter from './controllers/diceController.js';
import nameGeneratorRouter from './controllers/nameGeneratorController.js';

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

  // Public read, protected write routes
  app.use('/api/campaigns', campaignRouter);
  app.use('/api/quests', questRouter);

  // Protected application routes
  app.use('/api/characters', requireAuth, characterRouter);

  // Public extra mile features
  app.use('/api/dnd', dndRouter); // D&D 5e reference endpoints
  app.use('/api/roll', diceRouter); // Dice roller
  app.use('/api/names', nameGeneratorRouter); // Fantasy name generator

  app.use(unknownEndpoint);
  app.use(errorHandler);

  return app;
};

export default createApp;

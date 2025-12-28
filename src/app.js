//main express application configuration and routing setup
//sets default environment to test if not specified
if (!process.env.NODE_ENV) process.env.NODE_ENV = 'test';

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { errorHandler, unknownEndpoint } from './middleware/errorHandlers.js';
import { sessionMiddleware } from './middleware/session.js';
import { requireAuth } from './middleware/auth.js';

//import all route controllers
import authRouter from './controllers/authController.js';
import userRouter from './controllers/userController.js';
import questRouter from './controllers/questController.js';
import campaignRouter from './controllers/campaignController.js';
import characterRouter from './controllers/characterController.js';
import dndRouter from './controllers/dndController.js';
import diceRouter from './controllers/diceController.js';
import nameGeneratorRouter from './controllers/nameGeneratorController.js';

//creates and configures express app
const createApp = () => {
  const app = express();

  //trust proxy allows app to work behind reverse proxy on render
  app.set('trust proxy', 1);

  //middleware for parsing json and security headers
  app.use(express.json());
  app.use(helmet());

  //cors middleware for frontend cross origin requests
  const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    process.env.FRONTEND_URL
  ].filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        //allow requests with no origin like mobile apps or curl
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true
    })
  );

  //session middleware for user authentication
  app.use(sessionMiddleware);

  //authentication and user management routes
  app.use('/api/auth', authRouter);
  app.use('/api/users', userRouter);

  //campaign and quest routes are public read but protected write
  app.use('/api/campaigns', campaignRouter);
  app.use('/api/quests', questRouter);

  //character routes require authentication for all operations
  app.use('/api/characters', requireAuth, characterRouter);

  //public utility routes for dnd features
  app.use('/api/dnd', dndRouter);
  app.use('/api/roll', diceRouter);
  app.use('/api/names', nameGeneratorRouter);

  //error handling middleware must be last
  app.use(unknownEndpoint);
  app.use(errorHandler);

  return app;
};

export default createApp;

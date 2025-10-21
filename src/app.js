import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

import User from './models/User.js';
import Quest from './models/Quest.js';
import Character from './models/Character.js';
import Campaign from './models/Campaign.js';

import { validate } from './middleware/validateRequest.js';
import { errorHandler, unknownEndpoint } from './middleware/errorHandlers.js';
import { sessionMiddleware } from './middleware/session.js';
import { requireAdmin, requireAuth } from './middleware/auth.js';
import { HttpError } from './utils/HttpError.js';

dotenv.config();
connectDB();

const app = express();
app.set('trust proxy', 1);
app.use(express.json());

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

app.get('/users', async (req, res) => {
  const users = await User.find();
  res.json(users);
});

app.get('/campaigns', async (req, res) => {
  const campaigns = await Campaign.find().populate('dm players quests');
  res.json(campaigns);
});

app.get('/quests', async (req, res) => {
  const quests = await Quest.find().populate('campaign');
  res.json(quests);
});

app.get('/characters', async (req, res) => {
  const characters = await Character.find().populate('player campaign');
  res.json(characters);
});

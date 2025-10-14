const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
import User from './models/User';
import Quest from './models/Quest';
import Character from './models/Character';
import Campaign from './models/Campaign';

import { HttpError } from './utils/HttpError';

dotenv.config();
connectDB();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
